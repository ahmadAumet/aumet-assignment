export type OrderType = "Marketplace" | "P2P";

export type OrderStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Completed"
  | "Cancelled";

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  pharmacyName: string;
  type: OrderType;
  status: OrderStatus;
  amount: number;
  date: string;
  items: OrderItem[];
}

export interface OrderUpdate {
  id: string;
  status?: OrderStatus;
  amount?: number;
  timestamp: number;
}

// Separate UI state from server/data state
export interface UIState {
  selectedOrderId: string | null;
  isDetailsPanelOpen: boolean;
  filterStatus: OrderStatus | "All";
  filterType: OrderType | "All";
  searchQuery: string;
  highlightedOrderIds: Set<string>;
  isLiveUpdatesEnabled: boolean;
}
