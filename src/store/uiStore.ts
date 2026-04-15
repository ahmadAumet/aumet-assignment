/**
 * UI STATE STORE
 *
 * Holds purely client-side interaction state: which panel is open,
 * which row is selected, active filters, transient highlights.
 * This store never touches server data — it only controls what the
 * user sees and how they interact with the interface.
 */
import { create } from "zustand";
import { OrderStatus, OrderType } from "@/types/order";

interface UIState {
  selectedOrderId: string | null;
  isDetailsPanelOpen: boolean;
  filterStatus: OrderStatus | "All";
  filterType: OrderType | "All";
  searchQuery: string;
  highlightedOrderIds: Set<string>;
  isLiveUpdatesEnabled: boolean;

  // Actions
  selectOrder: (id: string | null) => void;
  closeDetailsPanel: () => void;
  setFilterStatus: (status: OrderStatus | "All") => void;
  setFilterType: (type: OrderType | "All") => void;
  setSearchQuery: (query: string) => void;
  setHighlightedIds: (ids: string[]) => void;
  clearHighlights: () => void;
  toggleLiveUpdates: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedOrderId: null,
  isDetailsPanelOpen: false,
  filterStatus: "All",
  filterType: "All",
  searchQuery: "",
  highlightedOrderIds: new Set(),
  isLiveUpdatesEnabled: true,

  selectOrder: (id) =>
    set({ selectedOrderId: id, isDetailsPanelOpen: id !== null }),

  closeDetailsPanel: () =>
    set({ isDetailsPanelOpen: false, selectedOrderId: null }),

  setFilterStatus: (filterStatus) => set({ filterStatus }),

  setFilterType: (filterType) => set({ filterType }),

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  setHighlightedIds: (ids) =>
    set({ highlightedOrderIds: new Set(ids) }),

  clearHighlights: () => set({ highlightedOrderIds: new Set() }),

  toggleLiveUpdates: () =>
    set((state) => ({ isLiveUpdatesEnabled: !state.isLiveUpdatesEnabled })),
}));
