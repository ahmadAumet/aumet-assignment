/*
  debug.js — Bug Fix Section

  Four real bugs I've run into, with buggy + fixed versions and explanations.
  Run: node debug.js
*/

// ── Bug #1: Closure captures wrong value in async loop ──

// BUGGY: `var` is function-scoped so by the time the timeouts fire,
// the loop is done and i === 5 for all of them.
function buggy_printWithDelay() {
  for (var i = 0; i < 5; i++) {
    setTimeout(function () {
      console.log("Index:", i); // always "Index: 5"
    }, i * 100);
  }
}

// FIXED: `let` is block-scoped — each iteration gets its own i
function fixed_printWithDelay() {
  for (let i = 0; i < 5; i++) {
    setTimeout(function () {
      console.log("Index:", i); // 0, 1, 2, 3, 4
    }, i * 100);
  }
}

// ── Bug #2: Mutating state directly ──

// BUGGY: mutates the original object. React/Zustand use reference equality
// to detect changes, so this looks like "nothing changed" to them.
function buggy_updateOrderStatus(order, newStatus) {
  order.status = newStatus;
  return order; // same reference — React won't re-render
}

// FIXED: return a new object. New reference = React knows to re-render.
function fixed_updateOrderStatus(order, newStatus) {
  return { ...order, status: newStatus };
}

// ── Bug #3: Race condition in async fetching ──

// BUGGY: if user switches orders quickly, a slow response from the first
// fetch can arrive after the second one and overwrite it with stale data.
async function buggy_fetchOrder(orderId, setState) {
  const res = await fetch(`/api/orders/${orderId}`);
  const data = await res.json();
  setState(data); // might be stale if a newer request already finished
}

// FIXED: cancel the previous request with AbortController so only the
// latest one can call setState.
function fixed_fetchOrder(orderId, setState) {
  const controller = new AbortController();

  fetch(`/api/orders/${orderId}`, { signal: controller.signal })
    .then((res) => res.json())
    .then((data) => setState(data))
    .catch((err) => {
      // AbortError is expected when we cancel — ignore it
      if (err.name !== "AbortError") console.error("Fetch failed:", err);
    });

  // return cleanup fn for useEffect
  return () => controller.abort();
}

// ── Bug #4: Off-by-one in pagination ──

// BUGGY: Math.floor(100/10) + 1 = 11, but there are only 10 pages.
// The +1 overcounts when total is exactly divisible by pageSize.
function buggy_getTotalPages(totalItems, pageSize) {
  return Math.floor(totalItems / pageSize) + 1;
}

// FIXED: Math.ceil handles both cases correctly
function fixed_getTotalPages(totalItems, pageSize) {
  return Math.ceil(totalItems / pageSize);
}

// ── Quick verification ──

console.log("=== Bug Fix Verification ===\n");

// Bug #2: mutation check
const order = { id: "ORD-001", status: "Pending", amount: 500 };
const buggyResult = buggy_updateOrderStatus(order, "Completed");
console.log("Bug #2 — same reference after mutation?", buggyResult === order); // true (bad)

const freshOrder = { id: "ORD-001", status: "Pending", amount: 500 };
const fixedResult = fixed_updateOrderStatus(freshOrder, "Completed");
console.log(
  "Fix #2 — new reference?",
  fixedResult !== freshOrder, // true (good)
  "| status:", fixedResult.status
);

// Bug #4: pagination
console.log("\nBug #4 — getTotalPages(100, 10):");
console.log("  Buggy:", buggy_getTotalPages(100, 10)); // 11 (wrong)
console.log("  Fixed:", fixed_getTotalPages(100, 10)); // 10 (correct)
console.log("getTotalPages(101, 10):");
console.log("  Buggy:", buggy_getTotalPages(101, 10)); // 11
console.log("  Fixed:", fixed_getTotalPages(101, 10)); // 11

console.log("\n=== Async fix demo (watch the order of indices): ===");
fixed_printWithDelay();
