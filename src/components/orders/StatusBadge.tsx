import { memo } from "react";
import { OrderStatus, OrderType } from "@/types/order";
import { Badge } from "@/components/ui/Badge";
import { STATUS_COLORS, TYPE_COLORS } from "@/utils/formatters";

interface StatusBadgeProps {
  status: OrderStatus;
}

interface TypeBadgeProps {
  type: OrderType;
}

export const StatusBadge = memo(function StatusBadge({ status }: StatusBadgeProps) {
  return <Badge label={status} className={STATUS_COLORS[status]} />;
});

export const TypeBadge = memo(function TypeBadge({ type }: TypeBadgeProps) {
  return <Badge label={type} className={TYPE_COLORS[type]} />;
});
