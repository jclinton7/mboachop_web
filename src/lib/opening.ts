/**
 * @module opening
 * @unit Unit 1 — The Web Platform and RIA Architecture (RIA 305)
 * @exercise Exercise 1 (ex01): Vendor Opening Hours
 *
 * Demonstrates TypeScript's `Pick<T, K>` utility type and lexicographical
 * time-range comparison using zero-padded 24-hour `"HH:MM"` strings.
 */
import type { Vendor } from "./menu.ts";

/**
 * Checks whether a vendor is open at a given 24-hour `"HH:MM"` time.
 *
 * Step 1: Narrow the parameter with `Pick<Vendor, "opensAt" | "closesAt">`
 *         so callers only need to provide the two time fields.
 * Step 2: Compare `"HH:MM"` strings directly — zero-padded 24-hour strings
 *         sort chronologically in lexicographical order.
 * Step 3: Treat `opensAt` as inclusive (`<=`) and `closesAt` as exclusive (`<`).
 *
 * @param vendor - Object containing `opensAt` and `closesAt` (`"HH:MM"`).
 * @param time - Target time to check (`"HH:MM"`).
 * @returns `true` if `opensAt <= time < closesAt`, otherwise `false`.
 */
export function isOpenAt(
  vendor: Pick<Vendor, "opensAt" | "closesAt">,
  time: string,
): boolean {
  // Opening time is inclusive; closing time is exclusive (e.g., 21:00 is closed).
  return vendor.opensAt <= time && time < vendor.closesAt;
}
