import { useEffect, useRef } from "react";
import { useOrdersStore } from "@/store/ordersStore";
import { useUIStore } from "@/store/uiStore";
import { generateRandomUpdates } from "@/services/orderService";

const MIN_INTERVAL_MS = 2000;
const MAX_INTERVAL_MS = 3000;
const HIGHLIGHT_DURATION_MS = 1500;

/**
 * Drives the real-time simulation loop.
 * Uses a ref-based timer (not state) to avoid re-render on each tick.
 * Interval is randomised between 2–3 s as specified.
 */
export function useOrderUpdates() {
  const orders = useOrdersStore((state) => state.orders);
  const applyUpdates = useOrdersStore((state) => state.applyUpdates);
  const isLiveEnabled = useUIStore((state) => state.isLiveUpdatesEnabled);
  const setHighlightedIds = useUIStore((state) => state.setHighlightedIds);
  const clearHighlights = useUIStore((state) => state.clearHighlights);

  // Keep a stable ref to the latest orders so the closure inside
  // setTimeout always reads current data without re-registering the effect.
  const ordersRef = useRef(orders);
  ordersRef.current = orders;

  const isEnabledRef = useRef(isLiveEnabled);
  isEnabledRef.current = isLiveEnabled;

  useEffect(() => {
    if (orders.length === 0) return;

    let timeoutId: ReturnType<typeof setTimeout>;

    function scheduleNext() {
      const delay =
        MIN_INTERVAL_MS +
        Math.random() * (MAX_INTERVAL_MS - MIN_INTERVAL_MS);

      timeoutId = setTimeout(() => {
        if (isEnabledRef.current) {
          const updates = generateRandomUpdates(ordersRef.current, 3);
          if (updates.length > 0) {
            applyUpdates(updates);
            const updatedIds = updates.map((u) => u.id);
            setHighlightedIds(updatedIds);

            // Clear flash highlight after duration
            setTimeout(clearHighlights, HIGHLIGHT_DURATION_MS);
          }
        }
        scheduleNext();
      }, delay);
    }

    scheduleNext();
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders.length > 0]);
}
