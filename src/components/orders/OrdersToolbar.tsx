"use client";

import { useUIStore } from "@/store/uiStore";
import { useOrdersStore } from "@/store/ordersStore";
import { OrderStatus, OrderType } from "@/types/order";
import { Button } from "@/components/ui/Button";
import { Search, Wifi, WifiOff } from "lucide-react";

const STATUS_OPTIONS: (OrderStatus | "All")[] = [
  "All",
  "Pending",
  "Processing",
  "Shipped",
  "Completed",
  "Cancelled",
];

const TYPE_OPTIONS: (OrderType | "All")[] = ["All", "Marketplace", "P2P"];

export function OrdersToolbar() {
  const searchQuery = useUIStore((s) => s.searchQuery);
  const filterStatus = useUIStore((s) => s.filterStatus);
  const filterType = useUIStore((s) => s.filterType);
  const isLive = useUIStore((s) => s.isLiveUpdatesEnabled);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const setFilterStatus = useUIStore((s) => s.setFilterStatus);
  const setFilterType = useUIStore((s) => s.setFilterType);
  const toggleLive = useUIStore((s) => s.toggleLiveUpdates);
  const lastUpdatedIds = useOrdersStore((s) => s.lastUpdatedIds);

  return (
    <div className="flex flex-col gap-3 px-4 py-3 border-b border-gray-200 bg-white shrink-0">
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by ID or pharmacy…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
          />
        </div>

        {/* Live toggle + indicator */}
        <div className="flex items-center gap-3">
          {isLive && lastUpdatedIds.length > 0 && (
            <span className="text-xs text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full animate-pulse">
              {lastUpdatedIds.length} updated
            </span>
          )}
          <Button
            variant={isLive ? "primary" : "secondary"}
            size="sm"
            onClick={toggleLive}
          >
            {isLive ? (
              <Wifi className="w-3.5 h-3.5" />
            ) : (
              <WifiOff className="w-3.5 h-3.5" />
            )}
            {isLive ? "Live" : "Paused"}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-500 font-medium">Status:</span>
          <div className="flex gap-1">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  filterStatus === s
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-500 font-medium">Type:</span>
          <div className="flex gap-1">
            {TYPE_OPTIONS.map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  filterType === t
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
