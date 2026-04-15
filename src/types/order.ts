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
