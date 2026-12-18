export function getDisplayStatus(rawStatus) {
  const upper = String(rawStatus || "PLACED").toUpperCase();
  if (upper === "PLACED" || upper === "CONFIRMED" || upper === "PENDING") {
    return "Pending";
  }
  if (upper === "PREPARING") return "Preparing";
  if (upper === "READY") return "Ready";
  if (upper === "COMPLETED") return "Completed";
  if (upper === "CANCELLED") return "Cancelled";
  return "Pending";
}

export function getNextDbStatus(rawStatus) {
  const upper = String(rawStatus || "PLACED").toUpperCase();
  if (upper === "PLACED" || upper === "CONFIRMED" || upper === "PENDING") {
    return "PREPARING";
  }
  if (upper === "PREPARING") return "READY";
  if (upper === "READY") return "COMPLETED";
  return null;
}

export function getNextStatusLabel(rawStatus) {
  const next = getNextDbStatus(rawStatus);
  if (!next) return null;
  return getDisplayStatus(next);
}

export function formatOrderTime(dateValue) {
  if (!dateValue) return "Time unavailable";
  return new Date(dateValue).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function mapOrderForDisplay(order, menuById = new Map()) {
  const items = (order.order_items || []).map((item) => {
    const qty = item.quantity || 1;
    const matchedMenu = menuById.get(item.menu_item_id);
    const name =
      item.item_name ||
      item.name ||
      matchedMenu?.name ||
      "Food Item";
    return `${qty}x ${name}`;
  });

  const shortId = order.id
    ? String(order.id).slice(0, 8).toUpperCase()
    : "ORD";

  return {
    id: order.id,
    orderId: shortId,
    token: order.token_number != null ? String(order.token_number) : "—",
    customer:
      order.customer_name ||
      order.student_name ||
      order.register_number ||
      (order.user_id
        ? `Student ${String(order.user_id).slice(0, 6)}`
        : "Student"),
    items,
    amount: order.total_amount ?? order.total ?? 0,
    rawStatus: String(order.status || "PLACED").toUpperCase(),
    status: getDisplayStatus(order.status),
    time: formatOrderTime(order.created_at),
    createdAt: order.created_at,
    estimatedWait: order.estimated_wait ?? "",
    specialInstructions: order.special_instructions || ""
  };
}

