import { Router } from "express";
import { z } from "zod";
import jwt from "jsonwebtoken";
import { supabaseAdmin } from "../config/supabase";
import { loadEnv } from "../config/env";

const router = Router();
const env = loadEnv();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

router.post("/register", async (req, res, next) => {
  try {
    const body = registerSchema.parse(req.body);

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email: body.email,
        password: body.password,
        email_confirm: true,
      });

    if (authError || !authData.user) {
      const message = authError?.message || "Failed to register user";
      return res.status(400).json({ error: { message } });
    }

    const userId = authData.user.id;

    const { error: insertError } = await supabaseAdmin.from("patients").insert({
      id: userId,
      name: body.name,
      email: body.email,
      phone: body.phone,
      role: "patient",
    });

    if (insertError) {
      return res
        .status(500)
        .json({ error: { message: "Failed to create patient profile" } });
    }

    const token = jwt.sign({ id: userId, role: "patient" }, env.JWT_SECRET, {
      expiresIn: "8h",
    });

    res.status(201).json({
      token,
      user: { id: userId, name: body.name, email: body.email, role: "patient" },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);

    const { data, error } = await supabaseAdmin.auth.signInWithPassword({
      email: body.email,
      password: body.password,
    });

    if (error || !data.session || !data.user) {
      return res
        .status(401)
        .json({ error: { message: "Invalid email or password" } });
    }

    const { data: patientRow, error: patientError } = await supabaseAdmin
      .from("patients")
      .select("id, name, email, role")
      .eq("id", data.user.id)
      .single();

    if (patientError || !patientRow) {
      return res
        .status(403)
        .json({ error: { message: "User profile not found or inactive" } });
    }

    const token = jwt.sign(
      { id: patientRow.id, role: patientRow.role },
      env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({ token, user: patientRow });
  } catch (err) {
    next(err);
  }
});

router.post("/admin/login", async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);

    const { data, error } = await supabaseAdmin.auth.signInWithPassword({
      email: body.email,
      password: body.password,
    });

    if (error || !data.session || !data.user) {
      return res
        .status(401)
        .json({ error: { message: "Invalid email or password" } });
    }

    const { data: patientRow, error: patientError } = await supabaseAdmin
      .from("patients")
      .select("id, name, email, role")
      .eq("id", data.user.id)
      .single();

    if (patientError || !patientRow || patientRow.role !== "admin") {
      return res
        .status(403)
        .json({ error: { message: "Admin access denied" } });
    }

    const token = jwt.sign(
      { id: patientRow.id, role: patientRow.role },
      env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({ token, user: patientRow });
  } catch (err) {
    next(err);
  }
});

export default router;

