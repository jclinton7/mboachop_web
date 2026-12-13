/**
 * @module note
 * @unit Unit 2 — TypeScript for the Browser (RIA 305)
 * @exercise Exercise 3 (ex03): A Note for the Vendor — Omitted, Never Null
 *
 * Demonstrates the MboaChop platform rule for optional fields ("omitted, never
 * null") and returning failures as a discriminated union (`NoteResult`) instead
 * of throwing exceptions.
 */
import type { Basket, BasketLine } from "./basket.ts";

/** Maximum allowed length (in characters) for a line-item vendor note. */
export const MAX_NOTE = 140;

/** Discriminated union representing either an updated basket or a domain error. */
export type NoteResult =
  | { ok: true; basket: Basket }
  | { ok: false; error: "NOT_IN_BASKET" | "NOTE_TOO_LONG" };

/**
 * Sets or clears a vendor note on a specific basket line without mutating `basket`.
 *
 * Step 1: Verify `productId` exists in `basket`; otherwise return `NOT_IN_BASKET`.
 * Step 2: Trim whitespace and enforce `MAX_NOTE` (140 chars); otherwise return `NOTE_TOO_LONG`.
 * Step 3: If the trimmed note is empty, **omit** the `note` key entirely
 *         (platform rule: optional properties are omitted, never `null` or `""`).
 * Step 4: Return a new `Basket` array with only the matching line updated.
 *
 * @param basket - Current immutable basket lines.
 * @param productId - Target product identifier.
 * @param note - Raw note text from the user.
 * @returns `NoteResult` indicating success with new basket or a typed error.
 */
export function setNote(
  basket: Basket,
  productId: string,
  note: string,
): NoteResult {
  if (!basket.some((l) => l.productId === productId)) {
    return { ok: false, error: "NOT_IN_BASKET" };
  }
  const text = note.trim();
  if (text.length > MAX_NOTE) return { ok: false, error: "NOTE_TOO_LONG" };

  const withNote = (line: BasketLine): BasketLine => {
    // Strip any existing `note` property first; re-attach only when non-empty.
    const { note: _old, ...rest } = line;
    return text === "" ? rest : { ...rest, note: text };
  };

  return {
    ok: true,
    basket: basket.map((l) => (l.productId === productId ? withNote(l) : l)),
  };
}
