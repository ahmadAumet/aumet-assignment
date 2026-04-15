import { format } from "date-fns";
import { OrderStatus, OrderType } from "@/types/order";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-SA", {
    style: "currency",
    currency: "SAR",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(isoString: string): string {
  try {
    return format(new Date(isoString), "dd MMM yyyy, HH:mm");
  } catch {
    return isoString;
  }
}

export const STATUS_COLORS: Record<OrderStatus, string> = {
  Pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  Processing: "bg-blue-100 text-blue-800 border-blue-200",
  Shipped: "bg-purple-100 text-purple-800 border-purple-200",
  Completed: "bg-green-100 text-green-800 border-green-200",
  Cancelled: "bg-red-100 text-red-800 border-red-200",
};

export const TYPE_COLORS: Record<OrderType, string> = {
  Marketplace: "bg-indigo-100 text-indigo-800 border-indigo-200",
  P2P: "bg-teal-100 text-teal-800 border-teal-200",
};
