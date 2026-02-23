import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { supabaseAdmin } from "../config/supabase";

const router = Router();

router.get("/", authenticate, async (_req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("hospitals")
      .select("*")
      .order("name");

    if (error) {
      return res.status(400).json({ error: { message: error.message } });
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
