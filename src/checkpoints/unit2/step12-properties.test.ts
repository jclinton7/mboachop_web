// @vitest-environment node
import {
  addItem,
  emptyBasket,
  removeItem,
  setQuantity,
  type Basket,
} from "../../basket/basket.ts";
import { DELIVERY_FEE, priceIndex, totals } from "../../basket/totals.ts";
import type { Product } from "../../model/catalogue.ts";
import { forAll, type Random } from "./property.ts";
import { seedProducts } from "./seed.ts";

// 80 products with distinct ids, so that baskets can reach 50 lines
const pool: Product[] = Array.from({ length: 80 }, (_, i) => ({
  ...seedProducts()[i % 12]!,
  id: `p${i}`,
}));
const prices = priceIndex(pool);

// #region generators
type Operation =
  | { kind: "add"; product: Product; quantity: number }
  | { kind: "set"; product: Product; quantity: number }
  | { kind: "remove"; product: Product };

const KINDS = ["add", "add", "add", "add", "set", "remove"] as const;

function operation(random: Random): Operation {
  const product = random.pick(pool);
  const quantity = random.int(-5, 120); // valid and invalid on purpose
  const kind = random.pick(KINDS); // four additions for one of each other
  return kind === "remove" ? { kind, product } : { kind, product, quantity };
}

function apply(basket: Basket, op: Operation): Basket {
  if (op.kind === "remove") return removeItem(basket, op.product.id);
  const result = op.kind === "add"
    ? addItem(basket, op.product, op.quantity)
    : setQuantity(basket, op.product.id, op.quantity);
  return result.ok ? result.basket : basket; // a refusal changes nothing
}

const operations = (random: Random): Operation[] =>
  Array.from({ length: random.int(0, 300) }, () => operation(random));
const run = (ops: Operation[]): Basket => ops.reduce(apply, emptyBasket);
// #endregion generators

// additions that are never refused: at most 40, of 1 or 2, on 30 products
const validAdds = (random: Random): Operation[] =>
  Array.from({ length: random.int(0, 40) }, () => ({
    kind: "add",
    product: random.pick(pool.slice(0, 30)),
    quantity: random.int(1, 2),
  }));

// #region limits
test("the limits always hold: 1-100 per line, at most 50 lines", () => {
  let full = 0;
  forAll(operations, (ops) => {
    const basket = run(ops);
    if (basket.length === 50) full++;
    expect(basket.length).toBeLessThanOrEqual(50);
    for (const line of basket) {
      expect(line.quantity).toBeGreaterThanOrEqual(1);
      expect(line.quantity).toBeLessThanOrEqual(100);
    }
    const ids = basket.map((l) => l.productId);
    expect(new Set(ids).size).toBe(ids.length); // one line per product
  });
  console.log(`200 random baskets, ${full} of them full (50 lines)`);
  expect(full).toBeGreaterThan(0); // the cases do reach the limit
});
// #endregion limits

test("total = items + 500, a whole number, for any non-empty basket", () => {
  forAll(operations, (ops) => {
    const basket = run(ops);
    const t = totals(basket, prices);
    expect(Number.isSafeInteger(t.total)).toBe(true);
    expect(t.total).toBe(t.items + (basket.length ? DELIVERY_FEE : 0));
  });
});

test("the order of the additions does not change the total", () => {
  forAll(validAdds, (adds) => {
    const forward = totals(run(adds), prices).total;
    const backward = totals(run([...adds].reverse()), prices).total;
    expect(backward).toBe(forward);
  });
});

test("adding a new product, then removing it, changes nothing", () => {
  forAll(operations, (ops) => {
    const before = run(ops).slice(0, 49);
    const fresh = { ...pool[0]!, id: "fresh" };
    const added = addItem(before, fresh, 3);
    if (!added.ok) throw new Error(added.error);
    expect(removeItem(added.basket, "fresh")).toEqual(before);
  });
});
