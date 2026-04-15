import { Order, OrderStatus, OrderUpdate } from "@/types/order";

/**
 * Simulates a real-time update by picking random orders and mutating
 * their status or amount — mimics WebSocket / SSE payloads.
 */
export function generateRandomUpdates(
  orders: Order[],
  batchSize: number = 3
): OrderUpdate[] {
  if (orders.length === 0) return [];

  const updatableStatuses: OrderStatus[] = [
    "Pending",
    "Processing",
    "Shipped",
    "Completed",
    "Cancelled",
  ];

  const shuffled = [...orders].sort(() => Math.random() - 0.5);
  const targets = shuffled.slice(0, batchSize);

  return targets.map((order) => {
    const updateType = Math.random() > 0.5 ? "status" : "amount";
    const update: OrderUpdate = { id: order.id, timestamp: Date.now() };

    if (updateType === "status") {
      // Pick a different status from current
      const others = updatableStatuses.filter((s) => s !== order.status);
      update.status = others[Math.floor(Math.random() * others.length)];
    } else {
      // Drift amount by ±10%
      const drift = (Math.random() * 0.2 - 0.1) * order.amount;
      update.amount = parseFloat((order.amount + drift).toFixed(2));
    }

    return update;
  });
}

export function applyUpdate(order: Order, update: OrderUpdate): Order {
  return {
    ...order,
    ...(update.status !== undefined && { status: update.status }),
    ...(update.amount !== undefined && { amount: update.amount }),
  };
}
