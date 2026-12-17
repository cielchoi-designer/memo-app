import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** null until .env.local provides the project URL and publishable key. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

export function requireSupabase() {
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}
