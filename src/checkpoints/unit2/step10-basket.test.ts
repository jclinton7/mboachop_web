// @vitest-environment node
import {
  addItem,
  emptyBasket,
  removeItem,
  setQuantity,
  type Basket,
  type BasketResult,
} from "../../basket/basket.ts";
import { product } from "./seed.ts";

const ndole = product("Ndolè plantain");
const plantain = product("Régime de plantain");

// unwrap a result in a test: fail loudly if it is an error
function basketOf(result: BasketResult): Basket {
  if (!result.ok) throw new Error(result.error);
  return result.basket;
}

test("Clarisse adds two ndolè and a bunch of plantain", () => {
  const one = basketOf(addItem(emptyBasket, ndole, 2));
  const two = basketOf(addItem(one, plantain));
  expect(two).toEqual([
    { productId: ndole.id, quantity: 2 },
    { productId: plantain.id, quantity: 1 },
  ]);
  expect(one).toHaveLength(1); // the old basket did not change
});

test("adding the same product again merges the lines", () => {
  const basket = basketOf(addItem(emptyBasket, ndole, 2));
  expect(basketOf(addItem(basket, ndole))).toEqual([
    { productId: ndole.id, quantity: 3 },
  ]);
});

test.each([0, 101, 2.5, -1])("quantity %d is refused", (quantity) => {
  expect(addItem(emptyBasket, ndole, quantity)).toEqual({
    ok: false,
    error: "QUANTITY_OUT_OF_RANGE",
  });
});

test("the limits: 100 per line, 50 lines, available products only", () => {
  const full = basketOf(addItem(emptyBasket, ndole, 100));
  expect(addItem(full, ndole)).toMatchObject({ ok: false });
  expect(addItem(emptyBasket, product("Bar frais"))).toEqual({
    ok: false,
    error: "UNAVAILABLE",
  });
  let basket = emptyBasket;
  for (let i = 0; i < 50; i++) {
    basket = basketOf(addItem(basket, { ...ndole, id: `meal-${i}` }));
  }
  expect(addItem(basket, plantain)).toMatchObject({ error: "TOO_MANY_LINES" });
});

test("change a quantity, then remove the line", () => {
  const basket = basketOf(addItem(emptyBasket, ndole));
  const changed = basketOf(setQuantity(basket, ndole.id, 4));
  expect(changed[0]?.quantity).toBe(4);
  expect(setQuantity(basket, plantain.id, 1)).toMatchObject({
    error: "NOT_IN_BASKET",
  });
  expect(removeItem(changed, ndole.id)).toEqual([]);
});
