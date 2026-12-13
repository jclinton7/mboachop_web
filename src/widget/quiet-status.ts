/**
 * @module quiet-status
 * @unit Unit 3 — DOM, Events and Accessibility (RIA 305)
 * @exercise Exercise 5 (ex05): A Debounced Status Line (Challenge)
 *
 * Demonstrates debouncing rapid `basketchange` custom events before updating
 * the polite ARIA live region (`role="status"`), so a screen reader announces
 * only the final settled state after rapid `+` clicks instead of every step.
 */
import { message } from "./messages.ts";

/**
 * Subscribes to `basketchange` on `root` and updates `status` after `delay` ms of quiet.
 *
 * Step 1: Track the pending `setTimeout` handle in `timer`.
 * Step 2: On each `basketchange` event, call `clearTimeout(timer)` to cancel
 *         any unannounced previous change.
 * Step 3: Schedule a new timer for `delay` ms (default 500 ms) that writes
 *         `message(detail)` into `status.textContent`.
 *
 * @param root - Basket widget root element dispatching `basketchange`.
 * @param status - Live region element (`role="status"`) to update.
 * @param delay - Debounce window in milliseconds (default `500`).
 */
export function connectQuietStatus(
  root: HTMLElement,
  status: HTMLElement,
  delay = 500,
): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  root.addEventListener("basketchange", ({ detail }) => {
    // Cancel any pending announcement so only the last rapid change speaks.
    clearTimeout(timer);
    timer = setTimeout(() => (status.textContent = message(detail)), delay);
  });
}
