import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "./env";

const env = loadEnv();

export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

