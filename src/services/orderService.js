import { supabase } from "../lib/supabase";

export async function placeOrder(items, specialInstructions = "") {
  if (!items || items.length === 0) {
    throw new Error("Your cart is empty");
  }

  const formattedItems = items.map((item) => ({
    menu_item_id: item.id,
    quantity: item.quantity
  }));

  const { data, error } = await supabase.rpc("place_student_order", {
    p_items: formattedItems,
    p_special_instructions: specialInstructions
  });

  if (error) throw error;

  return data;
}

export async function getMyOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

export async function getOrderById(orderId) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", orderId)
    .single();

  if (error) throw error;

  return data;
}

export async function getOrderStatus(orderId) {
  const { data, error } = await supabase
    .from("orders")
    .select("id, token_number, status, estimated_wait")
    .eq("id", orderId)
    .single();

  if (error) throw error;

  return data;
}