/**
 * debug.js — Bug Fix Section
 *
 * Each section below shows:
 *  1. A buggy function
 *  2. The fixed version
 *  3. Explanation of what was wrong and why it matters
 */

// ─────────────────────────────────────────────────────────────────────────────
// BUG #1 — Async loop with closure captures wrong variable
// ─────────────────────────────────────────────────────────────────────────────

// BUGGY VERSION
// Problem: `var` is function-scoped, not block-scoped.
// By the time each setTimeout fires, the loop has already finished
// and `i` is 5 for every callback.
function buggy_printWithDelay() {
  for (var i = 0; i < 5; i++) {
    setTimeout(function () {
      console.log("Index:", i); // always prints "Index: 5"
    }, i * 100);
  }
}

// FIXED VERSION
// Fix: replace `var` with `let`. `let` creates a new binding per
// iteration of the loop, so each closure captures its own `i`.
function fixed_printWithDelay() {
  for (let i = 0; i < 5; i++) {
    setTimeout(function () {
      console.log("Index:", i); // correctly prints 0, 1, 2, 3, 4
    }, i * 100);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// BUG #2 — Mutating state directly instead of returning a new object
// ─────────────────────────────────────────────────────────────────────────────

// BUGGY VERSION
// Problem: The function mutates `order.status` in place.
// In React / Redux / Zustand, mutating existing objects breaks reference
// equality checks, so components or selectors that rely on === comparison
// will NOT detect the change and will not re-render.
function buggy_updateOrderStatus(order, newStatus) {
  order.status = newStatus; // direct mutation — breaks immutability
  return order;
}

// FIXED VERSION
// Fix: Return a shallow copy of the object with the updated field.
// The new reference signals to state management that something changed.
function fixed_updateOrderStatus(order, newStatus) {
  return { ...order, status: newStatus };
}

// ─────────────────────────────────────────────────────────────────────────────
// BUG #3 — Race condition in async order fetching
// ─────────────────────────────────────────────────────────────────────────────

// BUGGY VERSION
// Problem: If the user changes `orderId` quickly, multiple in-flight fetch
// calls can resolve out-of-order. The last setState call wins — which may
// be an older response, stale data overwriting newer data.
async function buggy_fetchOrder(orderId, setState) {
  const response = await fetch(`/api/orders/${orderId}`);
  const data = await response.json();
  setState(data); // could be from a stale request
}

// FIXED VERSION
// Fix: Use an AbortController to cancel the previous request before
// starting a new one. The cleanup function (returned for useEffect) calls
// abort(), causing the stale fetch to reject, and setState is never called
// with outdated data.
function fixed_fetchOrder(orderId, setState) {
  const controller = new AbortController();

  fetch(`/api/orders/${orderId}`, { signal: controller.signal })
    .then((res) => res.json())
    .then((data) => setState(data))
    .catch((err) => {
      if (err.name !== "AbortError") {
        console.error("Fetch failed:", err);
      }
      // AbortError is expected and intentional — do nothing
    });

  // Return cleanup function for useEffect
  return () => controller.abort();
}

// ─────────────────────────────────────────────────────────────────────────────
// BUG #4 — Off-by-one in pagination calculation
// ─────────────────────────────────────────────────────────────────────────────

// BUGGY VERSION
// Problem: When totalItems is exactly divisible by pageSize (e.g. 100 / 10),
// this returns 11 instead of 10. The last "page" would be empty.
function buggy_getTotalPages(totalItems, pageSize) {
  return Math.floor(totalItems / pageSize) + 1;
}

// FIXED VERSION
// Fix: Use Math.ceil which naturally handles the edge case:
//   Math.ceil(100 / 10) === 10  ✓
//   Math.ceil(101 / 10) === 11  ✓
function fixed_getTotalPages(totalItems, pageSize) {
  return Math.ceil(totalItems / pageSize);
}

// ─────────────────────────────────────────────────────────────────────────────
// Quick self-test (run with: node debug.js)
// ─────────────────────────────────────────────────────────────────────────────
console.log("=== Bug Fix Verification ===\n");

// Test Bug #2
const order = { id: "ORD-001", status: "Pending", amount: 500 };
const buggyResult = buggy_updateOrderStatus(order, "Completed");
console.log(
  "Bug #2 (mutation) — same reference?",
  buggyResult === order // true — mutation, dangerous for React state
);

const freshOrder = { id: "ORD-001", status: "Pending", amount: 500 };
const fixedResult = fixed_updateOrderStatus(freshOrder, "Completed");
console.log(
  "Fix #2 (immutable) — new reference?",
  fixedResult !== freshOrder, // true — safe for React state
  "| new status:", fixedResult.status
);

// Test Bug #4
console.log("\nBug #4 — getTotalPages(100, 10):");
console.log("  Buggy:", buggy_getTotalPages(100, 10)); // 11 (wrong)
console.log("  Fixed:", fixed_getTotalPages(100, 10)); // 10 (correct)

console.log("\ngetTotalPages(101, 10):");
console.log("  Buggy:", buggy_getTotalPages(101, 10)); // 11 (correct by accident)
console.log("  Fixed:", fixed_getTotalPages(101, 10)); // 11 (correct)

console.log("\n=== Run fixed_printWithDelay() to see async fix ===");
fixed_printWithDelay();
