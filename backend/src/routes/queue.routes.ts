import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { supabaseAdmin } from "../config/supabase";

const router = Router();

router.get("/doctor/:doctorId", authenticate, async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    const date = (req.query.date as string) || new Date().toISOString().slice(0, 10);

    const { data: appointments, error } = await supabaseAdmin
      .from("appointments")
      .select("queue_number, status, priority")
      .eq("doctor_id", doctorId)
      .eq("date", date)
      .in("status", ["waiting", "in_consultation"]);

    if (error) {
      return res.status(400).json({ error: { message: error.message } });
    }

    if (!appointments || appointments.length === 0) {
      return res.json({
        currentToken: null,
        nextToken: null,
        totalWaiting: 0,
        estimatedMinutes: 0,
      });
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

    res.json({
      currentToken: current?.queue_number ?? null,
      nextToken: next?.queue_number ?? null,
      totalWaiting,
      estimatedMinutes,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/hospital/:hospitalId", authenticate, async (req, res, next) => {
  try {
    const { hospitalId } = req.params;

    const { data: appointments, error } = await supabaseAdmin
      .from("appointments")
      .select("id, status, doctor_id")
      .eq("hospital_id", hospitalId)
      .in("status", ["waiting", "in_consultation"]);

    if (error) {
      return res.status(400).json({ error: { message: error.message } });
    }

    const totalInside = appointments?.length ?? 0;
    const perDepartment: Record<string, number> = {};

    if (appointments && appointments.length > 0) {
      const doctorIds = [...new Set(appointments.map((a) => a.doctor_id))];
      const { data: doctors } = await supabaseAdmin
        .from("doctors")
        .select("id, department")
        .in("id", doctorIds);
      const doctorDept: Record<string, string> = {};
      doctors?.forEach((d) => {
        doctorDept[d.id] = d.department || "General";
      });
      appointments.forEach((a) => {
        const dept = doctorDept[a.doctor_id] || "General";
        perDepartment[dept] = (perDepartment[dept] || 0) + 1;
      });
    }

    const level = classifyCrowdLevel(totalInside);

    res.json({
      totalInside,
      perDepartment,
      level,
    });
  } catch (err) {
    next(err);
  }
});

function classifyCrowdLevel(totalInside: number): "Low" | "Medium" | "High" {
  if (totalInside < 20) return "Low";
  if (totalInside < 50) return "Medium";
  return "High";
}

export default router;

