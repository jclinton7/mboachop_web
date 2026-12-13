/**
 * @module price-orders
 * @unit Unit 2 — TypeScript for the Browser (RIA 305)
 * @exercise Exercise 5 (ex05): Price Every Seed Order (Challenge)
 *
 * Demonstrates composing `loadShop` (async parallel fetch + Zod validation +
 * `Loaded<T>` error-as-value), `priceIndex` + `totals` (integer FCFA arithmetic
 * with delivery fee), UTC timestamp sorting, and `formatFcfa` formatting.
 */
import { formatFcfa } from "./money.ts";
import { loadShop, type Loaded } from "./load-shop.ts";
import { priceIndex, totals } from "../basket/totals.ts";
import type { OrderStatus } from "../model/orders.ts";

/** Summary row for a single priced seed order. */
export interface PricedOrder {
  created: string;
  status: OrderStatus;
  total: number;
}

/**
 * Loads products and orders, prices each order in whole FCFA, and sorts chronologically.
 *
 * Step 1: Call `loadShop(fetchFn)` to fetch and validate products & orders in parallel.
 * Step 2: If `!shop.ok`, propagate the `Loaded` failure value unchanged (no throw).
 * Step 3: Build a `priceIndex` from `shop.data.products` and compute each order's
 *         `total` (items + delivery fee) using `totals(...)`.
 * Step 4: Sort rows by `created` (ISO-8601 UTC `Z` strings sort lexicographically).
 *
 * @param fetchFn - Fetch implementation (injectable for testing).
 * @returns `Loaded<PricedOrder[]>` with sorted priced orders or a typed failure.
 */
export async function priceOrders(
  fetchFn: typeof fetch = fetch,
): Promise<Loaded<PricedOrder[]>> {
  const shop = await loadShop(fetchFn);
  if (!shop.ok) return shop; // Propagate failure as a value.

  const prices = priceIndex(shop.data.products);
  const rows = shop.data.orders.map(({ created, status, items }) => {
    const basket = items.map((i) => ({
      productId: i.product_id,
      quantity: i.quantity,
    }));
    return { created, status, total: totals(basket, prices).total };
  });

  // UTC `Z` timestamps sort chronologically via lexicographical comparison.
  rows.sort((a, b) => a.created.localeCompare(b.created));
  return { ok: true, data: rows };
}

/**
 * Formats a `PricedOrder` into a fixed-width display line using `formatFcfa`.
 */
export const row = (o: PricedOrder): string =>
  `${o.created}  ${o.status.padEnd(10)} ${formatFcfa(o.total)}`;
