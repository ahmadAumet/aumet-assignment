import { useMemo } from "react";
import { useOrdersStore } from "@/store/ordersStore";
import { useUIStore } from "@/store/uiStore";
import { Order } from "@/types/order";

/**
 * Derives the filtered + searched order list from raw store data.
 * useMemo ensures this only recomputes when the source arrays change —
 * filtering 1000 records on every keystroke without memoization would
 * cause noticeable jank.
 */
export function useFilteredOrders(): Order[] {
  const orders = useOrdersStore((state) => state.orders);
  const filterStatus = useUIStore((state) => state.filterStatus);
  const filterType = useUIStore((state) => state.filterType);
  const searchQuery = useUIStore((state) => state.searchQuery);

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
