import { Router } from "express";
import { z } from "zod";
import { authenticate, AuthenticatedRequest, requireRole } from "../middleware/auth";
import { supabaseAdmin } from "../config/supabase";
import { emitCrowdUpdate, emitQueueUpdate } from "../socket";

const router = Router();

const createAppointmentSchema = z.object({
  doctorId: z.string().uuid(),
  hospitalId: z.string().uuid(),
  date: z.string(),
  timeSlot: z.string(),
  priority: z.enum(["normal", "emergency"]).default("normal"),
});

const updateStatusSchema = z.object({
  status: z.enum(["waiting", "in_consultation", "completed", "cancelled"]),
});

router.post(
  "/",
  authenticate,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: { message: "Unauthorized" } });
      }
      const body = createAppointmentSchema.parse(req.body);

      const { count, error: countError } = await supabaseAdmin
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .eq("doctor_id", body.doctorId)
        .eq("date", body.date)
        .eq("time_slot", body.timeSlot)
        .neq("status", "cancelled");

      if (countError) {
        return res.status(400).json({ error: { message: countError.message } });
      }

      const existingCount = count ?? 0;

      const { data: scheduleRow, error: scheduleError } = await supabaseAdmin
        .from("doctor_schedules")
        .select("max_patients_per_hour")
        .eq("doctor_id", body.doctorId)
        .limit(1)
        .single();

      if (scheduleError || !scheduleRow) {
        return res
          .status(400)
          .json({ error: { message: "Doctor schedule not found" } });
      }

      if (existingCount >= scheduleRow.max_patients_per_hour) {
        return res
          .status(409)
          .json({ error: { message: "Selected time slot is fully booked" } });
      }

      const { data: todaysAppointments } = await supabaseAdmin
        .from("appointments")
        .select("queue_number")
        .eq("doctor_id", body.doctorId)
        .eq("date", body.date);

      const maxQueue =
        todaysAppointments && todaysAppointments.length > 0
          ? Math.max(...todaysAppointments.map((a) => a.queue_number || 0))
          : 0;

      const queueNumber = maxQueue + 1;

      const { data, error } = await supabaseAdmin
        .from("appointments")
        .insert({
          patient_id: req.user.id,
          doctor_id: body.doctorId,
          hospital_id: body.hospitalId,
          date: body.date,
          time_slot: body.timeSlot,
          queue_number: queueNumber,
          status: "waiting",
          priority: body.priority,
        })
        .select("*")
        .single();

      if (error) {
        return res.status(400).json({ error: { message: error.message } });
      }

      await recomputeAndEmitQueue(body.doctorId, body.date, body.hospitalId);

      res.status(201).json(data);
    } catch (err) {
      next(err);
    }
  }
);

router.get("/my", authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: { message: "Unauthorized" } });
    }

    const { data, error } = await supabaseAdmin
      .from("appointments")
      .select("*")
      .eq("patient_id", req.user.id)
      .order("date", { ascending: true })
      .order("time_slot", { ascending: true });

    if (error) {
      return res.status(400).json({ error: { message: error.message } });
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get(
  "/doctor/:doctorId/today",
  authenticate,
  requireRole(["admin"]),
  async (req, res, next) => {
    try {
      const { doctorId } = req.params;
      const today = new Date().toISOString().slice(0, 10);

      const { data, error } = await supabaseAdmin
        .from("appointments")
        .select("*")
        .eq("doctor_id", doctorId)
        .eq("date", today)
        .order("queue_number", { ascending: true });

      if (error) {
        return res.status(400).json({ error: { message: error.message } });
      }

      res.json(data);
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/:id/status",
  authenticate,
  requireRole(["admin"]),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const body = updateStatusSchema.parse(req.body);

      const { data: existing, error: existingError } = await supabaseAdmin
        .from("appointments")
        .select("doctor_id, date, hospital_id")
        .eq("id", id)
        .single();

      if (existingError || !existing) {
        return res
          .status(404)
          .json({ error: { message: "Appointment not found" } });
      }

      const updatePayload: { status: string; completed_at?: string } = {
        status: body.status,
      };
      if (body.status === "completed") {
        updatePayload.completed_at = new Date().toISOString();
      }
      const { data, error } = await supabaseAdmin
        .from("appointments")
        .update(updatePayload)
        .eq("id", id)
        .select("*")
        .single();

      if (error) {
        return res.status(400).json({ error: { message: error.message } });
      }

      await recomputeAndEmitQueue(
        existing.doctor_id,
        existing.date,
        existing.hospital_id
      );

      res.json(data);
    } catch (err) {
      next(err);
    }
  }
);

async function recomputeAndEmitQueue(
  doctorId: string,
  date: string,
  hospitalId: string
) {
  const { data: appointments } = await supabaseAdmin
    .from("appointments")
    .select("queue_number, status, priority")
    .eq("doctor_id", doctorId)
    .eq("date", date)
    .in("status", ["waiting", "in_consultation"]);

  if (!appointments) {
    emitQueueUpdate(doctorId, {
      currentToken: null,
      nextToken: null,
      totalWaiting: 0,
      estimatedMinutes: 0,
    });
    return;
  }

  const sorted = appointments.sort((a, b) => {
    if (a.priority !== b.priority) {
      return a.priority === "emergency" ? -1 : 1;
    }
    return (a.queue_number || 0) - (b.queue_number || 0);
  });

  const current =
    sorted.find((a) => a.status === "in_consultation") ?? sorted[0] ?? null;
  const next =
    sorted.find(
      (a) =>
        a.status === "waiting" &&
        (!current || (a.queue_number || 0) > (current.queue_number || 0))
    ) ?? null;

  const totalWaiting = sorted.filter((a) => a.status === "waiting").length;

  const { data: doctorRow } = await supabaseAdmin
    .from("doctors")
    .select("avg_consultation_minutes")
    .eq("id", doctorId)
    .single();

  const avgMinutes = doctorRow?.avg_consultation_minutes ?? 15;

  const patientsAhead = sorted.filter(
    (a) =>
      a.status === "waiting" &&
      (!current || (a.queue_number || 0) < (current.queue_number || 0))
  ).length;

  const estimatedMinutes = patientsAhead * avgMinutes;

  emitQueueUpdate(doctorId, {
    currentToken: current?.queue_number ?? null,
    nextToken: next?.queue_number ?? null,
    totalWaiting,
    estimatedMinutes,
  });

  const { data: insideAppointments } = await supabaseAdmin
    .from("appointments")
    .select("id, status, doctor_id")
    .eq("hospital_id", hospitalId)
    .in("status", ["waiting", "in_consultation"]);

  const totalInside = insideAppointments?.length ?? 0;

  const crowdLevel = classifyCrowdLevel(totalInside);

  emitCrowdUpdate(hospitalId, {
    totalInside,
    crowdLevel,
  });
}

function classifyCrowdLevel(totalInside: number): "Low" | "Medium" | "High" {
  if (totalInside < 20) return "Low";
  if (totalInside < 50) return "Medium";
  return "High";
}

export default router;

