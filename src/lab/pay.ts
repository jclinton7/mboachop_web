/**
 * @module pay
 * @unit Unit 1 — The Web Platform and RIA Architecture (RIA 305)
 * @exercise Exercise 2 (ex02): Event Loop Order with `async`/`await`
 *
 * Models Arnaud tapping "Pay with mobile money" to illustrate how synchronous
 * execution, microtasks (`queueMicrotask`, `Promise.then`, `await` continuations),
 * and macrotasks (`setTimeout(..., 0)`) are scheduled in the browser event loop.
 */

/**
 * Simulates a payment button click handler and logs each scheduling phase.
 *
 * Execution order when invoked by a caller that logs `"caller: continues"`
 * immediately after calling `payClicked(log)`:
 * 1. `"tap: pay"` — runs synchronously before the first `await`.
 * 2. `"caller: continues"` — `await` yields control back to the caller.
 * 3. `"microtask: disable button"` — first microtask queued.
 * 4. `"after await: request sent"` — `await Promise.resolve()` continuation.
 * 5. `"handler: end"` — remaining synchronous code in the resumed async body.
 * 6. `"then: receipt drafted"` — microtask queued after `await`.
 * 7. `"timer: show spinner"` — macrotask runs only after the microtask queue drains.
 *
 * @param log - Callback receiving each ordered trace line.
 */
export async function payClicked(log: (line: string) => void): Promise<void> {
  // Step 1: Synchronous start of the click handler.
  log("tap: pay");

  // Step 2: Queue a macrotask (runs in a future event-loop turn).
  setTimeout(() => log("timer: show spinner"), 0);

  // Step 3: Queue a microtask (runs before any macrotask, right after sync code).
  queueMicrotask(() => log("microtask: disable button"));

  // Step 4: Suspend `payClicked` and queue its continuation as a microtask.
  await Promise.resolve();

  // Step 5: Resumed continuation runs after earlier microtasks.
  log("after await: request sent");

  // Step 6: Queue another microtask inside the resumed continuation.
  Promise.resolve().then(() => log("then: receipt drafted"));

  // Step 7: Finishes the resumed turn synchronously before step 6's `.then()`.
  log("handler: end");
}
