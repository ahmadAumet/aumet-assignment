import { useMemo } from "react";
import { useOrdersStore } from "@/store/ordersStore";
import { useUIStore } from "@/store/uiStore";
import { Order } from "@/types/order";

// Memoised so we don't re-filter 1000 rows on every render
export function useFilteredOrders(): Order[] {
  const orders = useOrdersStore((state) => state.orders);
  const filterStatus = useUIStore((s) => s.filterStatus);
  const filterType = useUIStore((s) => s.filterType);
  const searchQuery = useUIStore((s) => s.searchQuery);

  return useMemo(() => {
    let result = orders;

    if (filterStatus !== "All") {
      result = result.filter((o) => o.status === filterStatus);
    }
    if (filterType !== "All") {
      result = result.filter((o) => o.type === filterType);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.pharmacyName.toLowerCase().includes(q)
      );
    }

    return result;
  }, [orders, filterStatus, filterType, searchQuery]);
}
