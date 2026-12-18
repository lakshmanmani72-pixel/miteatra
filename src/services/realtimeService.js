import { supabase } from "../lib/supabase";

let channelCounter = 0;

function nextChannelName(prefix) {
  channelCounter += 1;
  return `${prefix}-${Date.now()}-${channelCounter}`;
}

export function subscribeToOrder(orderId, onUpdate) {
  const channel = supabase
    .channel(nextChannelName(`order-${orderId}`))
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "orders",
        filter: `id=eq.${orderId}`
      },
      (payload) => {
        onUpdate(payload.new);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToStudentOrders(studentId, onUpdate) {
  const channel = supabase
    .channel(nextChannelName(`student-orders-${studentId}`))
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "orders",
        filter: `user_id=eq.${studentId}`
      },
      (payload) => {
        onUpdate(payload);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToAllOrders(onUpdate) {
  const channel = supabase
    .channel(nextChannelName("admin-orders"))
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "orders"
      },
      (payload) => {
        onUpdate(payload);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
