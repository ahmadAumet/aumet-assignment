import { Order, OrderStatus, OrderUpdate } from "@/types/order";

const ALL_STATUSES: OrderStatus[] = [
  "Pending",
  "Processing",
  "Shipped",
  "Completed",
  "Cancelled",
];

// Pick random orders and generate fake updates (status change or amount drift)
export function generateRandomUpdates(
  orders: Order[],
  batchSize = 3
): OrderUpdate[] {
  if (orders.length === 0) return [];

  const shuffled = [...orders].sort(() => Math.random() - 0.5);
  const targets = shuffled.slice(0, batchSize);

  return targets.map((order) => {
    const update: OrderUpdate = { id: order.id, timestamp: Date.now() };

    if (Math.random() > 0.5) {
      // change status to something different
      const others = ALL_STATUSES.filter((s) => s !== order.status);
      update.status = others[Math.floor(Math.random() * others.length)];
    } else {
      // drift amount by ±10%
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
