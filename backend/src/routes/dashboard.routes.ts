import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth";
import { supabaseAdmin } from "../config/supabase";

const router = Router();

router.get(
  "/summary",
  authenticate,
  requireRole(["admin"]),
  async (_req, res, next) => {
    try {
      const today = new Date().toISOString().slice(0, 10);

      const { count: totalPatientsToday } = await supabaseAdmin
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .eq("date", today);

      const { count: totalCompleted } = await supabaseAdmin
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .eq("date", today)
        .eq("status", "completed");

      const { data: completedRows } = await supabaseAdmin
        .from("appointments")
        .select("created_at, completed_at")
        .eq("date", today)
        .eq("status", "completed");

      let avgWaitingMinutes = 0;
      if (completedRows && completedRows.length > 0) {
        const diffs = completedRows
          .map((r: any) => {
            if (!r.created_at || !r.completed_at) return null;
            const start = new Date(r.created_at).getTime();
            const end = new Date(r.completed_at).getTime();
            return (end - start) / 60000;
          })
          .filter((v) => v !== null) as number[];
        if (diffs.length > 0) {
          avgWaitingMinutes =
            diffs.reduce((sum, v) => sum + v, 0) / diffs.length;
        }
      }

      const { data: hourlyCounts } = await supabaseAdmin
        .from("appointments")
        .select("created_at")
        .eq("date", today);

      const peakByHour: Record<string, number> = {};
      hourlyCounts?.forEach((row: any) => {
        const hour = new Date(row.created_at).getHours();
        const label = `${hour.toString().padStart(2, "0")}:00`;
        peakByHour[label] = (peakByHour[label] || 0) + 1;
      });

      res.json({
        totalPatientsToday: totalPatientsToday ?? 0,
        totalCompleted: totalCompleted ?? 0,
        avgWaitingMinutes,
        peakBookingHours: peakByHour,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  "/graphs",
  authenticate,
  requireRole(["admin"]),
  async (_req, res, next) => {
    try {
      const { data: snapshots, error } = await supabaseAdmin
        .from("queue_snapshots")
        .select("*")
        .order("timestamp", { ascending: true });

      if (error) {
        return res.status(400).json({ error: { message: error.message } });
      }

      res.json(snapshots);
    } catch (err) {
      next(err);
    }
  }
);

export default router;

