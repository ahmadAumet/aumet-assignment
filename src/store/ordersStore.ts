// Server state — the actual order data.
// Kept separate from uiStore so a future API layer only touches this file.
import { create } from "zustand";
import { Order, OrderStatus, OrderUpdate } from "@/types/order";
import { applyUpdate } from "@/services/orderService";

interface OrdersState {
  orders: Order[];
  isLoading: boolean;
  lastUpdatedIds: string[];
  initOrders: (orders: Order[]) => void;
  applyUpdates: (updates: OrderUpdate[]) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
}

export const useOrdersStore = create<OrdersState>((set) => ({
  orders: [],
  isLoading: true,
  lastUpdatedIds: [],

  initOrders: (orders) => set({ orders, isLoading: false }),

  applyUpdates: (updates) =>
    set((state) => {
      const updateMap = new Map(updates.map((u) => [u.id, u]));
      const next = state.orders.map((order) => {
        const u = updateMap.get(order.id);
        return u ? applyUpdate(order, u) : order;
      });
      return { orders: next, lastUpdatedIds: updates.map((u) => u.id) };
    }),

  updateOrderStatus: (id, status) =>
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    })),
}));
