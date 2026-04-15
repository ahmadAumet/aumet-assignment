/**
 * SERVER STATE STORE
 *
 * Holds data that originates from (or would originate from) a remote server:
 * the orders list and any in-flight update tracking.
 * Kept separate from UI state intentionally — server state hydration, caching,
 * and invalidation logic should never be mixed with pure UI concerns.
 */
import { create } from "zustand";
import { Order, OrderStatus, OrderUpdate } from "@/types/order";
import { applyUpdate } from "@/services/orderService";

interface OrdersState {
  orders: Order[];
  isLoading: boolean;
  lastUpdatedIds: string[];

  // Actions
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
      // Build a lookup map to avoid O(n²) iteration
      const updateMap = new Map(updates.map((u) => [u.id, u]));
      const updatedOrders = state.orders.map((order) => {
        const update = updateMap.get(order.id);
        return update ? applyUpdate(order, update) : order;
      });

      return {
        orders: updatedOrders,
        lastUpdatedIds: updates.map((u) => u.id),
      };
    }),

  updateOrderStatus: (id, status) =>
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    })),
}));
