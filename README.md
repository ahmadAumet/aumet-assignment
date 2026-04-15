# Aumet — Real-Time Orders Dashboard

A performant, real-time pharmacy orders management dashboard built with **Next.js 15**, **TypeScript**, **Zustand**, and **TanStack Virtual**.

---

## Quick Start

```bash
npm install
npm run dev
# → http://localhost:3000
```

To verify the bug fix section:

```bash
node debug.js
```

---

## Architecture

### Folder Structure

```
src/
├── app/                    # Next.js App Router pages & layout
├── components/
│   ├── orders/             # Domain-specific order components
│   │   ├── OrdersTable.tsx        # Virtualised table shell
│   │   ├── OrderRow.tsx           # Individual row (memoised)
│   │   ├── OrderDetailsPanel.tsx  # Slide-in details panel
│   │   ├── OrdersToolbar.tsx      # Search + filter bar
│   │   ├── StatsBar.tsx           # KPI summary cards
│   │   └── StatusBadge.tsx        # Reusable status/type badges
│   └── ui/                 # Generic, domain-agnostic primitives
│       ├── Badge.tsx
│       └── Button.tsx
├── hooks/
│   ├── useOrders.ts        # Derives filtered order list
│   ├── useOrderUpdates.ts  # Real-time simulation loop
│   └── useOrderDetails.ts  # Detail panel state facade
├── services/
│   ├── mockData.ts         # 1 000-record generator
│   └── orderService.ts     # Update generation & application
├── store/
│   ├── ordersStore.ts      # SERVER STATE (Zustand)
│   └── uiStore.ts          # UI STATE (Zustand)
├── types/
│   └── order.ts            # Shared TypeScript interfaces
└── utils/
    └── formatters.ts       # Currency, date, colour helpers
```

---

## State Management Decision — Zustand

**Why Zustand over Redux / Context?**

| Concern | Decision |
|---|---|
| Boilerplate | Zustand requires ~10 lines to define a slice vs Redux's actions + reducers + selectors |
| Performance | Zustand uses shallow equality by default; components subscribe only to the slices they use |
| Server vs UI state | Two separate `create()` stores enforce the boundary at the module level |
| DevTools | Zustand integrates with Redux DevTools out of the box |

**The key design choice: two stores, not one.**

- `ordersStore` — owns the data that would come from a real API/WebSocket. Any data-fetching layer (React Query, SWR) would hydrate this store. It knows nothing about which row is selected or what filters are active.
- `uiStore` — owns everything the user sees and controls: selected row, panel open state, active filters, search query, highlight animations. It contains zero business logic.

This split means that a real backend integration only needs to touch `ordersStore`. UI behaviour can be tested or changed independently.

---

## Performance Decisions

### 1 — Row Virtualisation (`@tanstack/react-virtual`)

**Problem:** Rendering 1 000 `<div>` rows simultaneously means 1 000 DOM nodes, 1 000 layout calculations, and 1 000 React elements participating in every reconciliation cycle. On a mid-range device this causes visible jank on scroll and on updates.

**Solution:** `useVirtualizer` measures the scroll container and renders only the rows currently visible in the viewport (typically ~15–20) plus an 8-row overscan buffer. The total DOM node count stays constant regardless of dataset size.

**Impact:** Initial render time drops from O(n) to O(viewport). Scroll remains at 60 fps because layout only recalculates for ~20 elements.

### 2 — Row Memoisation (`React.memo`)

**Problem:** When the real-time update fires every 2–3 seconds and updates 3 rows, the default React reconciler would re-render every visible `OrderRow` (up to ~20). Most of them have not changed.

**Solution:** `OrderRow` is wrapped with `React.memo`. React does a props comparison before deciding to re-render. Only rows whose `order`, `isSelected`, or `isHighlighted` props changed will re-render. 17 out of 20 visible rows are skipped entirely.

### 3 — Selective Store Subscriptions

Each component subscribes to only the slice it needs:

```ts
// This component re-renders only when selectedOrderId changes
const selectedOrderId = useUIStore((s) => s.selectedOrderId);
```

A component that only shows filter buttons will never re-render when orders data changes. Zustand's selector function performs reference equality on the returned value — if it hasn't changed, the component is skipped.

### 4 — Memoised Filter Computation (`useMemo`)

`useFilteredOrders()` wraps the filter + search computation in `useMemo` with `[orders, filterStatus, filterType, searchQuery]` as dependencies. Filtering 1 000 objects on every keystroke without memoisation would cascade a recompute into every visible row.

### 5 — Ref-based Timer (no state for intervals)

The real-time update loop in `useOrderUpdates` uses `useRef` + `setTimeout` rather than `useState` for the timer. Storing interval IDs in state would trigger a re-render of the component that owns the effect, creating an unnecessary render cycle every 2–3 seconds.

---

## What I Would Improve Given More Time

1. **Optimistic updates with rollback** — When the user clicks "Mark Completed", show the change immediately but also queue a PATCH request. On failure, roll back via the store.

2. **React Query / TanStack Query for server state** — Replace the manual `ordersStore` initialisation with `useQuery`. TanStack Query handles caching, background refetching, stale-while-revalidate, and deduplication out of the box.

3. **WebSocket integration** — Swap the `setTimeout` simulation in `useOrderUpdates` for a real WebSocket connection. The store interface stays identical; only the update source changes.

4. **Column sorting** — TanStack Table's `getSortedRowModel()` integrates directly with the virtual list. Would add sort by date, amount, or status.

5. **Pagination as alternative to virtualisation** — For very slow connections, traditional pagination is better UX. The architecture supports swapping strategies without touching the store.

6. **E2E tests** — Playwright tests covering the update loop, filter interactions, and detail panel status changes.

7. **Accessibility** — Add `aria-sort`, keyboard navigation for the table rows, and a focus trap inside the details panel.

---

## Bug Fix Section

See [`debug.js`](./debug.js) for four real-world bugs with explanations:

| Bug | Root Cause | Fix |
|---|---|---|
| #1 Async loop | `var` is function-scoped; all closures capture final `i` | Replace `var` with `let` |
| #2 State mutation | Direct property mutation breaks reference equality in React | Return `{ ...order, status: newStatus }` |
| #3 Race condition | Slow responses overwrite faster ones | `AbortController` to cancel stale requests |
| #4 Pagination off-by-one | `Math.floor + 1` wrong when total is divisible by page size | `Math.ceil(total / pageSize)` |
