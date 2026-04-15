import { useEffect, useRef } from "react";
import { useOrdersStore } from "@/store/ordersStore";
import { useUIStore } from "@/store/uiStore";
import { generateRandomUpdates } from "@/services/orderService";

// Simulates real-time order updates on a 2-3s random interval.
// Uses refs so the setTimeout closure always sees fresh data
// without re-registering the effect on every orders change.
export function useOrderUpdates() {
  const orders = useOrdersStore((s) => s.orders);
  const applyUpdates = useOrdersStore((s) => s.applyUpdates);
  const isLiveEnabled = useUIStore((s) => s.isLiveUpdatesEnabled);
  const setHighlightedIds = useUIStore((s) => s.setHighlightedIds);
  const clearHighlights = useUIStore((s) => s.clearHighlights);

  const ordersRef = useRef(orders);
  ordersRef.current = orders;

  const isEnabledRef = useRef(isLiveEnabled);
  isEnabledRef.current = isLiveEnabled;

  useEffect(() => {
    if (orders.length === 0) return;

    let timeoutId: ReturnType<typeof setTimeout>;

    function tick() {
      // randomise between 2-3s so it feels organic
      const delay = 2000 + Math.random() * 1000;

      timeoutId = setTimeout(() => {
        if (isEnabledRef.current) {
          const updates = generateRandomUpdates(ordersRef.current, 3);
          if (updates.length > 0) {
            applyUpdates(updates);
            setHighlightedIds(updates.map((u) => u.id));
            setTimeout(clearHighlights, 1500);
          }
        }
        tick();
      }, delay);
    }

    tick();
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders.length]);
}
