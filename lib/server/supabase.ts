import { createClient, type SupabaseClient } from "@supabase/supabase-js";

declare global {
  var __alkarSupabaseAdmin: SupabaseClient | undefined;
}

function getRequiredEnv(name: "SUPABASE_URL" | "SUPABASE_SERVICE_ROLE_KEY") {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} tanimli degil. .env.local dosyasini kontrol et.`);
  }
  return value;
}

export function getSupabaseAdmin() {
  if (!global.__alkarSupabaseAdmin) {
    global.__alkarSupabaseAdmin = createClient(
      getRequiredEnv("SUPABASE_URL"),
      getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  }

  return global.__alkarSupabaseAdmin;
}
