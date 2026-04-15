# Aumet — Real-Time Orders Dashboard

Pharmacy orders dashboard built with Next.js, TypeScript, Zustand, and TanStack Virtual.

## Getting Started

```bash
npm install
npm run dev
# http://localhost:3000
```

Run `node debug.js` to see the bug fix section output.

---

## Folder Structure

```
src/
├── app/                    # Next.js App Router (page + layout)
├── components/
│   ├── orders/             # Everything order-related
│   └── ui/                 # Generic Button, Badge, etc.
├── hooks/                  # useFilteredOrders, useOrderUpdates, useOrderDetails
├── services/               # Mock data generation + update logic
├── store/                  # Zustand stores (server state + UI state)
├── types/                  # TypeScript interfaces
└── utils/                  # Formatters (currency, date, colours)
```

---

## State Management — Why Zustand

I went with Zustand over Redux because for a project this size, Redux would be overkill. The amount of boilerplate (action types, reducers, selectors, dispatch) isn't worth it when Zustand gives you the same functionality in ~10 lines per store. Context was out too — it re-renders every consumer on any state change, which defeats the purpose when we're trying to keep 1000 rows performant.

**Two separate stores, not one.** This was intentional:

- **ordersStore** — holds the actual orders data. If this was a real app, this is where React Query or a WebSocket handler would plug in. It doesn't know or care about filters or which row is selected.
- **uiStore** — selection state, filters, search query, panel open/close, highlights. Pure client-side stuff.

The split means swapping in a real API later only touches `ordersStore`. UI logic stays independent.

---

## Performance

The main challenge was keeping things smooth with 1000 rows updating every 2-3 seconds. Here's what I did:

**Virtualisation** — TanStack's `useVirtualizer` only renders the ~20 rows visible in the viewport plus an 8-row overscan buffer. Without this, 1000 DOM nodes makes scrolling and updates noticeably laggy on mid-range devices.

**React.memo on OrderRow** — When 3 orders update every tick, the default behaviour would re-render all ~20 visible rows. Wrapping `OrderRow` in `React.memo` means only the 3 changed rows actually re-render. The other 17 get skipped.

**Zustand selectors** — Each component subscribes to only the slice it needs (`useUIStore(s => s.filterStatus)`). So the toolbar doesn't re-render when order data changes, and the stats bar doesn't re-render when the search query changes.

**useMemo for filtering** — `useFilteredOrders()` wraps the filter/search logic in `useMemo`. Without it, filtering 1000 items recalculates on every render even if nothing changed.

**Refs for the timer** — The update loop stores orders and the enabled flag in refs instead of depending on them directly. Otherwise the effect would re-register on every update, creating a render cycle every 2-3 seconds for no reason.

---

## What I'd Improve

- **React Query** for server state — proper caching, background refetch, stale-while-revalidate instead of manual store hydration
- **WebSocket** instead of setTimeout simulation — the store interface stays the same, just swap the source
- **Column sorting** — TanStack Table's sort model would plug in cleanly with the virtual list
- **Optimistic updates** — show status changes immediately, rollback on API failure
- **E2E tests** with Playwright — especially the update loop and filter interactions
- **Better accessibility** — keyboard nav for table rows, focus trap in the details panel, aria-sort on columns

---

## Bug Fix Section

See [debug.js](./debug.js) — four bugs with explanations:

1. **Closure scoping** — `var` vs `let` in async loops
2. **State mutation** — direct mutation breaks React's reference equality checks
3. **Race condition** — stale async responses overwriting fresh data
4. **Off-by-one** — pagination math when total is divisible by page size
