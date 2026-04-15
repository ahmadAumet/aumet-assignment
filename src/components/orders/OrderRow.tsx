import { memo } from "react";
import { Order } from "@/types/order";
import { StatusBadge, TypeBadge } from "./StatusBadge";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { clsx } from "clsx";

interface OrderRowProps {
  order: Order;
  isSelected: boolean;
  isHighlighted: boolean;
  onClick: (id: string) => void;
  style?: React.CSSProperties;
}

/**
 * Wrapped with React.memo so only rows whose props actually change get
 * re-rendered during real-time updates. With 1000 rows, skipping
 * 997 renders per update cycle has measurable impact.
 */
export const OrderRow = memo(function OrderRow({
  order,
  isSelected,
  isHighlighted,
  onClick,
  style,
}: OrderRowProps) {
  return (
    <div
      role="row"
      style={style}
      onClick={() => onClick(order.id)}
      className={clsx(
        "grid grid-cols-[140px_1fr_120px_130px_120px_160px] items-center px-4 h-[52px]",
        "border-b border-gray-100 cursor-pointer select-none",
        "transition-colors duration-150",
        isSelected && "bg-indigo-50 border-indigo-200",
        isHighlighted && !isSelected && "bg-amber-50 animate-pulse-once",
        !isSelected && !isHighlighted && "hover:bg-gray-50"
      )}
    >
      <span className="text-xs font-mono text-gray-500 truncate">{order.id}</span>
      <span className="text-sm font-medium text-gray-900 truncate pr-2">
        {order.pharmacyName}
      </span>
      <span>
        <TypeBadge type={order.type} />
      </span>
      <span>
        <StatusBadge status={order.status} />
      </span>
      <span className="text-sm tabular-nums text-right font-medium text-gray-800">
        {formatCurrency(order.amount)}
      </span>
      <span className="text-xs text-gray-400 text-right">
        {formatDate(order.date)}
      </span>
    </div>
  );
});
