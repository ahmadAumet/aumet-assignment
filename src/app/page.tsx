"use client";

import { useEffect } from "react";
import { useOrdersStore } from "@/store/ordersStore";
import { useOrderUpdates } from "@/hooks/useOrderUpdates";
import { OrdersTable } from "@/components/orders/OrdersTable";
import { OrdersToolbar } from "@/components/orders/OrdersToolbar";
import { OrderDetailsPanel } from "@/components/orders/OrderDetailsPanel";
import { StatsBar } from "@/components/orders/StatsBar";
import { generateOrders } from "@/services/mockData";
import { Activity } from "lucide-react";

/**
 * Root page component.
 * Initialises 1000 mock orders once on mount and starts the live update loop.
 */
export default function DashboardPage() {
  const initOrders = useOrdersStore((s) => s.initOrders);
  const isLoading = useOrdersStore((s) => s.isLoading);

  // Kick off real-time simulation
  useOrderUpdates();

  useEffect(() => {
    // Generate outside render to avoid blocking paint
    const orders = generateOrders(1000);
    initOrders(orders);
  }, [initOrders]);

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      {/* Top Nav */}
      <header className="flex items-center gap-3 px-6 py-3 bg-white border-b border-gray-200 shrink-0 shadow-sm">
        <div className="flex items-center gap-2 text-indigo-600">
          <Activity className="w-5 h-5" />
          <span className="font-bold text-lg tracking-tight">Aumet</span>
        </div>
        <div className="w-px h-5 bg-gray-200" />
        <h1 className="text-sm font-semibold text-gray-700">
          Orders Dashboard
        </h1>
        <div className="ml-auto">
          <span className="text-xs text-gray-400">Real-time • Live updates</span>
        </div>
      </header>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
            <p className="text-sm text-gray-500">Loading 1,000 orders…</p>
          </div>
        </div>
      ) : (
        <main className="flex-1 flex flex-col min-h-0">
          <StatsBar />
          <OrdersToolbar />
          <div className="flex-1 min-h-0 relative">
            <OrdersTable />
          </div>
        </main>
      )}

      <OrderDetailsPanel />
    </div>
  );
}
