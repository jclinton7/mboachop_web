// The seed with its types. Casts, not checks: step06 proves the seed
// matches these types.
import type { Product } from "../../model/catalogue.ts";
import type { Order } from "../../model/orders.ts";
import { readData } from "./data.ts";

export const seedProducts = () => readData("products.json") as Product[];
export const seedOrders = () => readData("orders.json") as Order[];

export function product(name: string): Product {
  const found = seedProducts().find((p) => p.name === name);
  if (!found) throw new Error(`no product named ${name}`);
  return found;
}
