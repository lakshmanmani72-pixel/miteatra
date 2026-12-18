import { supabase } from "../lib/supabase";

export async function getTodayTokens() {
  const today = new Date().toLocaleDateString("en-CA");

  const { data, error } = await supabase
    .from("orders")
    .select("id, token_number, status, estimated_wait, created_at")
    .eq("token_date", today)
    .order("token_number", { ascending: true });

  if (!error) {
    return data || [];
  }

  // Fallback to created_at window for today if token_date column is absent
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const fallback = await supabase
    .from("orders")
    .select("id, token_number, status, estimated_wait, created_at")
    .gte("created_at", startOfDay.toISOString())
    .order("token_number", { ascending: true });

  if (fallback.error) throw fallback.error;
  return fallback.data || [];
}

export async function getNextTokenNumber() {
  const today = new Date().toLocaleDateString("en-CA");

  const { data, error } = await supabase
    .from("daily_tokens")
    .select("last_token")
    .eq("token_date", today)
    .maybeSingle();

  if (error) throw error;

  return (data?.last_token ?? 0) + 1;
}
