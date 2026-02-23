import { Router } from "express";
import { z } from "zod";
import { authenticate, requireRole, AuthenticatedRequest } from "../middleware/auth";
import { supabaseAdmin } from "../config/supabase";

const router = Router();

const doctorSchema = z.object({
  name: z.string().min(2),
  specialization: z.string().min(2),
  department: z.string().min(2),
  avgConsultationMinutes: z.number().int().positive().default(15),
  hospitalId: z.string().uuid().optional(),
});

const scheduleSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startTime: z.string(),
  endTime: z.string(),
  maxPatientsPerHour: z.number().int().positive(),
});

router.post(
  "/",
  authenticate,
  requireRole(["admin"]),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const body = doctorSchema.parse(req.body);

      const { data, error } = await supabaseAdmin
        .from("doctors")
        .insert({
          name: body.name,
          specialization: body.specialization,
          department: body.department,
          avg_consultation_minutes: body.avgConsultationMinutes,
          hospital_id: body.hospitalId ?? null,
        })
        .select("*")
        .single();

      if (error) {
        return res.status(400).json({ error: { message: error.message } });
      }

      res.status(201).json(data);
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  "/:id",
  authenticate,
  requireRole(["admin"]),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const body = doctorSchema.partial().parse(req.body);
      const { id } = req.params;

      const { data, error } = await supabaseAdmin
        .from("doctors")
        .update({
          name: body.name,
          specialization: body.specialization,
          department: body.department,
          avg_consultation_minutes: body.avgConsultationMinutes,
          hospital_id: body.hospitalId,
        })
        .eq("id", id)
        .select("*")
        .single();

      if (error) {
        return res.status(400).json({ error: { message: error.message } });
      }

      res.json(data);
    } catch (err) {
      next(err);
    }
  }
);

router.get("/", authenticate, async (req, res, next) => {
  try {
    const { specialization, department, hospitalId } = req.query;
    let query = supabaseAdmin.from("doctors").select("*");

    if (specialization) {
      query = query.eq("specialization", specialization as string);
    }
    if (department) {
      query = query.eq("department", department as string);
    }
    if (hospitalId) {
      query = query.eq("hospital_id", hospitalId as string);
    }

    const { data, error } = await query;

    if (error) {
      return res.status(400).json({ error: { message: error.message } });
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/:id/schedules",
  authenticate,
  requireRole(["admin"]),
  async (req, res, next) => {
    try {
      const schedules = z.array(scheduleSchema).parse(req.body);
      const { id: doctorId } = req.params;

      await supabaseAdmin
        .from("doctor_schedules")
        .delete()
        .eq("doctor_id", doctorId);

      const { error } = await supabaseAdmin.from("doctor_schedules").insert(
        schedules.map((s) => ({
          doctor_id: doctorId,
          weekday: s.weekday,
          start_time: s.startTime,
          end_time: s.endTime,
          max_patients_per_hour: s.maxPatientsPerHour,
        }))
      );

      if (error) {
        return res.status(400).json({ error: { message: error.message } });
      }

      res.status(201).json({ success: true });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/:id/schedules", authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from("doctor_schedules")
      .select("*")
      .eq("doctor_id", id);

    if (error) {
      return res.status(400).json({ error: { message: error.message } });
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;

