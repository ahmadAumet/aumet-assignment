import { useCallback } from "react";
import { useOrdersStore } from "@/store/ordersStore";
import { useUIStore } from "@/store/uiStore";
import { Order, OrderStatus } from "@/types/order";

interface UseOrderDetailsReturn {
  selectedOrder: Order | null;
  isOpen: boolean;
  openDetails: (id: string) => void;
  closeDetails: () => void;
  updateStatus: (status: OrderStatus) => void;
}

export function useOrderDetails(): UseOrderDetailsReturn {
  const orders = useOrdersStore((state) => state.orders);
  const updateOrderStatus = useOrdersStore((state) => state.updateOrderStatus);
  const selectedOrderId = useUIStore((state) => state.selectedOrderId);
  const isOpen = useUIStore((state) => state.isDetailsPanelOpen);
  const selectOrder = useUIStore((state) => state.selectOrder);
  const closeDetailsPanel = useUIStore((state) => state.closeDetailsPanel);

  const selectedOrder = selectedOrderId
    ? (orders.find((o) => o.id === selectedOrderId) ?? null)
    : null;

  const openDetails = useCallback(
    (id: string) => selectOrder(id),
    [selectOrder]
  );

  const closeDetails = useCallback(
    () => closeDetailsPanel(),
    [closeDetailsPanel]
  );

  const updateStatus = useCallback(
    (status: OrderStatus) => {
      if (selectedOrderId) {
        updateOrderStatus(selectedOrderId, status);
      }
    },
    [selectedOrderId, updateOrderStatus]
  );

  return { selectedOrder, isOpen, openDetails, closeDetails, updateStatus };
}
