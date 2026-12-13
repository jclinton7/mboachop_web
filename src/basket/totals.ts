// Totals in whole FCFA: items + the platform's 500 FCFA delivery fee.
import { formatFcfa } from "../lib/money.ts";
import type { Money, Product } from "../model/catalogue.ts";
import type { CreateOrder, Delivery } from "../model/orders.ts";
import type { Basket } from "./basket.ts";

// #region totals
export const DELIVERY_FEE: Money = 500;

export interface Totals {
  readonly items: Money;
  readonly delivery: Money;
  readonly total: Money;
}

export const priceIndex = (products: readonly Product[]) =>
  new Map(products.map((p) => [p.id, p.priceFcfa] as const));

export function totals(
  basket: Basket,
  prices: ReadonlyMap<string, Money>,
): Totals {
  let items = 0;
  for (const { productId, quantity } of basket) {
    const price = prices.get(productId); // Money | undefined
    if (price === undefined) throw new Error(`no price for ${productId}`);
    items += price * quantity; // integers: the sum is exact
  }
  const delivery = basket.length === 0 ? 0 : DELIVERY_FEE;
  return { items, delivery, total: items + delivery };
}

export const receipt = ({ items, delivery, total }: Totals): string =>
  `items ${formatFcfa(items)} + delivery ${formatFcfa(delivery)}` +
  ` = ${formatFcfa(total)}`;
// #endregion totals

// #region request
// The body of POST /orders. A note the customer left empty is omitted:
// never sent as "" or null.
export function toCreateOrder(basket: Basket, delivery: Delivery): CreateOrder {
  return {
    items: basket.map(({ productId, quantity, note }) => ({
      product_id: productId,
      quantity,
      ...(note?.trim() ? { note: note.trim() } : {}),
    })),
    delivery,
  };
}
// #endregion request
