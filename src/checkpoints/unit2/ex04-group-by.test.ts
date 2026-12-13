// @vitest-environment node
import { groupBy } from "../../lib/group-by.ts";
import type { Product } from "../../model/catalogue.ts";
import { seedOrders, seedProducts } from "./seed.ts";

test("products by type: K is inferred as the literal union", () => {
  const byType = groupBy(seedProducts(), (p) => p.type);
  expectTypeOf(byType).toEqualTypeOf<Map<"Meal" | "Produce", Product[]>>();
  expect(byType.get("Meal")).toHaveLength(6);
});

test("products by vendor: Kameni sells four", () => {
  const byVendor = groupBy(seedProducts(), (p) => p.vendor_id);
  const sizes = [...byVendor.values()].map((g) => g.length);
  expect(sizes.sort()).toEqual([1, 1, 2, 4, 4]);
});

test("orders by quarter keep their order", () => {
  const byQuarter = groupBy(seedOrders(), (o) => o.delivery.quarter);
  const statuses = byQuarter.get("Bonamoussadi")?.map((o) => o.status);
  expect(statuses).toEqual(["created", "cancelled"]);
});
