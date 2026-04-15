"use client";

import { useOrderDetails } from "@/hooks/useOrderDetails";
import { OrderStatus } from "@/types/order";
import { StatusBadge, TypeBadge } from "./StatusBadge";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { X, Package, CheckCircle, XCircle } from "lucide-react";
import { clsx } from "clsx";

const ACTIONABLE_STATUSES: OrderStatus[] = ["Completed", "Cancelled"];

export function OrderDetailsPanel() {
  const { selectedOrder, isOpen, closeDetails, updateStatus } =
    useOrderDetails();

  if (!isOpen || !selectedOrder) return null;

  const itemsTotal = selectedOrder.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-40 lg:hidden"
        onClick={closeDetails}
      />

      {/* Panel */}
      <aside
        className={clsx(
          "fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50",
          "flex flex-col border-l border-gray-200",
          "transition-transform duration-300",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {selectedOrder.id}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {selectedOrder.pharmacyName}
            </p>
          </div>
          <button
            onClick={closeDetails}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Close panel"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Meta */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-xs text-gray-400 uppercase tracking-wide">
                Type
              </span>
              <div>
                <TypeBadge type={selectedOrder.type} />
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-gray-400 uppercase tracking-wide">
                Status
              </span>
              <div>
                <StatusBadge status={selectedOrder.status} />
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-gray-400 uppercase tracking-wide">
                Date
              </span>
              <p className="text-sm text-gray-700">
                {formatDate(selectedOrder.date)}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-gray-400 uppercase tracking-wide">
                Total
              </span>
              <p className="text-sm font-semibold text-gray-900">
                {formatCurrency(selectedOrder.amount)}
              </p>
            </div>
          </div>

          {/* Items */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Package className="w-4 h-4 text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-700">
                Order Items ({selectedOrder.items.length})
              </h3>
            </div>
            <div className="rounded-lg border border-gray-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">
                      Item
                    </th>
                    <th className="text-center px-3 py-2 text-xs font-semibold text-gray-500">
                      Qty
                    </th>
                    <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">
                      Unit Price
                    </th>
                    <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map((item, i) => (
                    <tr
                      key={item.id}
                      className={clsx(
                        "border-b border-gray-50 last:border-0",
                        i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                      )}
                    >
                      <td className="px-3 py-2.5 text-gray-800 font-medium">
                        {item.name}
                      </td>
                      <td className="px-3 py-2.5 text-center text-gray-600 tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-2.5 text-right text-gray-600 tabular-nums">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-medium text-gray-800 tabular-nums">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-between px-3 py-2.5 bg-gray-50 border-t border-gray-100">
                <span className="text-sm font-semibold text-gray-700">
                  Total
                </span>
                <span className="text-sm font-bold text-gray-900 tabular-nums">
                  {formatCurrency(itemsTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-5 border-t border-gray-100 space-y-3">
          <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">
            Update Status
          </p>
          <div className="flex gap-3">
            <Button
              variant="primary"
              className="flex-1 justify-center"
              disabled={
                selectedOrder.status === "Completed" ||
                selectedOrder.status === "Cancelled"
              }
              onClick={() => updateStatus("Completed")}
            >
              <CheckCircle className="w-4 h-4" />
              Mark Completed
            </Button>
            <Button
              variant="danger"
              className="flex-1 justify-center"
              disabled={
                selectedOrder.status === "Completed" ||
                selectedOrder.status === "Cancelled"
              }
              onClick={() => updateStatus("Cancelled")}
            >
              <XCircle className="w-4 h-4" />
              Cancel
            </Button>
          </div>
          {(selectedOrder.status === "Completed" ||
            selectedOrder.status === "Cancelled") && (
            <p className="text-xs text-center text-gray-400">
              This order is already {selectedOrder.status.toLowerCase()}.
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
