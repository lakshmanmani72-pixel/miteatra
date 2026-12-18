import { supabase } from "../lib/supabase";

export async function getTodayTokens() {
  const today = new Date().toLocaleDateString("en-CA");

  const { data, error } = await supabase
    .from("orders")
    .select("token_number, status, created_at")
    .eq("token_date", today)
    .order("token_number", { ascending: true });

  if (error) throw error;

  return data;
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