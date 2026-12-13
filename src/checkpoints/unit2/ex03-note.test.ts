// @vitest-environment node
import type { Basket } from "../../basket/basket.ts";
import { setNote } from "../../basket/note.ts";

const basket: Basket = [{ productId: "ndole", quantity: 2 }];

test("a note is trimmed and kept", () => {
  const result = setNote(basket, "ndole", "  sans piment ");
  expect(result).toEqual({
    ok: true,
    basket: [{ productId: "ndole", quantity: 2, note: "sans piment" }],
  });
});

test("an empty note removes the key: omitted, never null", () => {
  const noted = setNote(basket, "ndole", "bien chaud");
  if (!noted.ok) throw new Error(noted.error);
  const cleared = setNote(noted.basket, "ndole", "   ");
  if (!cleared.ok) throw new Error(cleared.error);
  expect("note" in cleared.basket[0]!).toBe(false);
});

test("too long, or not in the basket: refused", () => {
  expect(setNote(basket, "ndole", "x".repeat(141))).toMatchObject({
    error: "NOTE_TOO_LONG",
  });
  expect(setNote(basket, "koki", "ok")).toMatchObject({
    error: "NOT_IN_BASKET",
  });
});
