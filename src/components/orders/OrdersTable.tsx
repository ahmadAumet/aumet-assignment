"use client";

import { useRef, useCallback } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useFilteredOrders } from "@/hooks/useOrders";
import { useUIStore } from "@/store/uiStore";
import { OrderRow } from "./OrderRow";
import { ChevronDown } from "lucide-react";

const ROW_HEIGHT = 52;

const COLUMNS = [
  { label: "Order ID", className: "w-[140px]" },
  { label: "Pharmacy Name", className: "flex-1" },
  { label: "Type", className: "w-[120px]" },
  { label: "Status", className: "w-[130px]" },
  { label: "Amount", className: "w-[120px] text-right" },
  { label: "Date", className: "w-[160px] text-right" },
];

/**
 * PERFORMANCE: TanStack Virtualizer renders only the rows currently
 * visible in the viewport (+ overscan buffer). Rendering 1000 DOM nodes
 * at once would make initial paint and every update sluggish.
 * With virtualisation the DOM node count stays ~20 regardless of dataset size.
 */
export function OrdersTable() {
  const orders = useFilteredOrders();
  const selectedOrderId = useUIStore((s) => s.selectedOrderId);
  const highlightedIds = useUIStore((s) => s.highlightedOrderIds);
  const selectOrder = useUIStore((s) => s.selectOrder);

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: orders.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
  });

  const handleRowClick = useCallback(
    (id: string) => selectOrder(id),
    [selectOrder]
  );

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalHeight = rowVirtualizer.getTotalSize();

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Table Header */}
      <div className="grid grid-cols-[140px_1fr_120px_130px_120px_160px] items-center px-4 h-10 bg-gray-50 border-b border-gray-200 shrink-0">
        {COLUMNS.map((col) => (
          <div
            key={col.label}
            className={`flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wide ${col.className}`}
          >
            {col.label}
            <ChevronDown className="w-3 h-3 opacity-40" />
          </div>
        ))}
      </div>

      {/* Virtualised Rows */}
      <div
        ref={parentRef}
        className="overflow-auto flex-1 min-h-0"
        role="table"
        aria-label="Orders table"
      >
        {orders.length === 0 ? (
          <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
            No orders match your filters.
          </div>
        ) : (
          <div style={{ height: totalHeight, position: "relative" }}>
            {virtualItems.map((virtualRow) => {
              const order = orders[virtualRow.index];
              return (
                <OrderRow
                  key={order.id}
                  order={order}
                  isSelected={order.id === selectedOrderId}
                  isHighlighted={highlightedIds.has(order.id)}
                  onClick={handleRowClick}
                  style={{
                    position: "absolute",
                    top: virtualRow.start,
                    left: 0,
                    right: 0,
                    height: ROW_HEIGHT,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-gray-100 bg-gray-50 text-xs text-gray-400 shrink-0">
        Showing {orders.length.toLocaleString()} orders
      </div>
    </div>
  );
}
