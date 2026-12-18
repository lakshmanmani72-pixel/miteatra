import { supabase } from "../lib/supabase";

const allowedStatuses = [
  "PLACED",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "CANCELLED"
];

export async function getAllOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

export async function getActiveOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .not("status", "in", '("COMPLETED","CANCELLED")')
    .order("created_at", { ascending: true });

  if (error) throw error;

  return data;
}

export async function updateOrderStatus(orderId, status) {
  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid order status");
  }

  const { data, error } = await supabase
    .from("orders")
    .update({
      status,
      updated_at: new Date().toISOString()
    })
    .eq("id", orderId)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function updateEstimatedWait(orderId, minutes) {
  if (!Number.isInteger(minutes) || minutes < 0) {
    throw new Error("Invalid estimated waiting time");
  }

  const { data, error } = await supabase
    .from("orders")
    .update({
      estimated_wait: minutes,
      updated_at: new Date().toISOString()
    })
    .eq("id", orderId)
    .select()
    .single();

  if (error) throw error;

  return data;
}