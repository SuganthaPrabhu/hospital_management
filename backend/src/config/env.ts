import dotenv from "dotenv";

dotenv.config();

export interface Env {
  PORT: number;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_KEY: string;
  JWT_SECRET: string;
  FRONTEND_ORIGIN: string;
}

export function loadEnv(): Env {
  const {
    PORT,
    SUPABASE_URL,
    SUPABASE_SERVICE_KEY,
    JWT_SECRET,
    FRONTEND_ORIGIN,
  } = process.env;

  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !JWT_SECRET) {
    throw new Error(
      "Missing required environment variables: SUPABASE_URL, SUPABASE_SERVICE_KEY, JWT_SECRET"
    );
  }

  return {
    PORT: PORT ? Number(PORT) : 4000,
    SUPABASE_URL,
    SUPABASE_SERVICE_KEY,
    JWT_SECRET,
    FRONTEND_ORIGIN: FRONTEND_ORIGIN || "*",
  };
}

