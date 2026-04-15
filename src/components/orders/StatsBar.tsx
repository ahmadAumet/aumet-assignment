"use client";

import { useMemo } from "react";
import { useOrdersStore } from "@/store/ordersStore";
import { formatCurrency } from "@/utils/formatters";
import { ShoppingCart, CheckCircle, Clock, TrendingUp } from "lucide-react";

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${color}`}>
      <div className="shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-base font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export function StatsBar() {
  const orders = useOrdersStore((s) => s.orders);

  const stats = useMemo(() => {
    const total = orders.length;
    const completed = orders.filter((o) => o.status === "Completed").length;
    const pending = orders.filter(
      (o) => o.status === "Pending" || o.status === "Processing"
    ).length;
    const revenue = orders
      .filter((o) => o.status === "Completed")
      .reduce((sum, o) => sum + o.amount, 0);

    return { total, completed, pending, revenue };
  }, [orders]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-4 bg-white border-b border-gray-200 shrink-0">
      <StatCard
        icon={<ShoppingCart className="w-5 h-5 text-indigo-500" />}
        label="Total Orders"
        value={stats.total.toLocaleString()}
        color="border-indigo-100 bg-indigo-50/50"
      />
      <StatCard
        icon={<CheckCircle className="w-5 h-5 text-green-500" />}
        label="Completed"
        value={stats.completed.toLocaleString()}
        color="border-green-100 bg-green-50/50"
      />
      <StatCard
        icon={<Clock className="w-5 h-5 text-yellow-500" />}
        label="In Progress"
        value={stats.pending.toLocaleString()}
        color="border-yellow-100 bg-yellow-50/50"
      />
      <StatCard
        icon={<TrendingUp className="w-5 h-5 text-teal-500" />}
        label="Revenue"
        value={formatCurrency(stats.revenue)}
        color="border-teal-100 bg-teal-50/50"
      />
    </div>
  );
}
