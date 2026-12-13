// @vitest-environment node
import { formatFcfa } from "../../lib/money.ts";
import { addItem, emptyBasket, type Basket } from "../../basket/basket.ts";
import {
  priceIndex,
  receipt,
  toCreateOrder,
  totals,
} from "../../basket/totals.ts";
import { CreateOrderSchema } from "../../model/schemas.ts";
import { plain } from "../helpers.ts";
import { product, seedOrders, seedProducts } from "./seed.ts";

const prices = priceIndex(seedProducts());
// Clarisse's seed order: 2 x Ndolè plantain, 1 x Régime de plantain
const clarisse: Basket = seedOrders()[0]!.items.map((item) => ({
  productId: item.product_id,
  quantity: item.quantity,
}));

test("items + 500 FCFA delivery, in whole FCFA", () => {
  const t = totals(clarisse, prices);
  console.log(plain(receipt(t)));
  expect(t).toEqual({ items: 5500, delivery: 500, total: 6000 });
});

test("an empty basket costs nothing, not even delivery", () => {
  expect(totals(emptyBasket, prices).total).toBe(0);
});

test("formatFcfa refuses what is not whole FCFA", () => {
  expect(() => formatFcfa(1250 * 0.15)).toThrow(RangeError);
  expect(() => formatFcfa(-500)).toThrow("not a whole FCFA amount");
});

test("the request body is valid and omits an empty note", () => {
  const added = addItem(emptyBasket, product("Koki et plantain"));
  if (!added.ok) throw new Error(added.error);
  const lines = [...added.basket, { ...clarisse[0]!, note: " sans piment " },
    { ...clarisse[1]!, note: "  " }];
  const body = toCreateOrder(lines, seedOrders()[0]!.delivery);
  expect(CreateOrderSchema.safeParse(body).success).toBe(true);
  expect(body.items.map((i) => i.note)).toEqual([undefined, "sans piment",
    undefined]);
  expect(JSON.stringify(body)).not.toMatch(/null|""/);
});
