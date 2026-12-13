/**
 * @module last-vendor
 * @unit Unit 1 — The Web Platform and RIA Architecture (RIA 305)
 * @exercise Exercise 3 (ex03): Defensive `localStorage` Persistence
 *
 * Demonstrates persisting user state in `localStorage` while guarding against
 * browser storage exceptions (`SecurityError`, `QuotaExceededError`).
 */

/** Storage key used to remember the last vendor Clarisse opened. */
const KEY = "mboachop:last-vendor";

/**
 * Persists the last opened vendor ID in browser storage.
 *
 * Step 1: Accept an optional `storage` parameter (default `localStorage`)
 *         to allow dependency injection of mock `Storage` in unit tests.
 * Step 2: Wrap `setItem` in `try/catch` so quota or privacy restrictions
 *         never crash the application.
 *
 * @param id - Vendor identifier to persist.
 * @param storage - Storage backend (defaults to `localStorage`).
 */
export function rememberVendor(id: string, storage = localStorage): void {
  try {
    storage.setItem(KEY, id);
  } catch {
    // Storage full, blocked, or disabled: fail silently so the app stays usable.
  }
}

/**
 * Reads the last opened vendor ID from browser storage.
 *
 * Step 1: Call `storage.getItem(KEY)` and convert `null` to `undefined`.
 * Step 2: Catch any `SecurityError` when storage access is denied and return `undefined`.
 *
 * @param storage - Storage backend (defaults to `localStorage`).
 * @returns The stored vendor ID, or `undefined` if absent or inaccessible.
 */
export function lastVendor(storage = localStorage): string | undefined {
  try {
    return storage.getItem(KEY) ?? undefined;
  } catch {
    return undefined;
  }
}
