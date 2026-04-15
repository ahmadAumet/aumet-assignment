import { useCallback } from "react";
import { useOrdersStore } from "@/store/ordersStore";
import { useUIStore } from "@/store/uiStore";
import { OrderStatus } from "@/types/order";

// Convenience hook that wires up the detail panel logic in one place
export function useOrderDetails() {
  const orders = useOrdersStore((s) => s.orders);
  const updateOrderStatus = useOrdersStore((s) => s.updateOrderStatus);
  const selectedOrderId = useUIStore((s) => s.selectedOrderId);
  const isOpen = useUIStore((s) => s.isDetailsPanelOpen);
  const selectOrder = useUIStore((s) => s.selectOrder);
  const closeDetails = useUIStore((s) => s.closeDetailsPanel);

  const selectedOrder = selectedOrderId
    ? orders.find((o) => o.id === selectedOrderId) ?? null
    : null;

  const updateStatus = useCallback(
    (status: OrderStatus) => {
      if (selectedOrderId) updateOrderStatus(selectedOrderId, status);
    },
    [selectedOrderId, updateOrderStatus]
  );

  return {
    selectedOrder,
    isOpen,
    openDetails: selectOrder,
    closeDetails,
    updateStatus,
  };
}
