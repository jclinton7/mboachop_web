// @vitest-environment node
import { ORDER_STATUSES, deliveryLine } from "../../model/orders.ts";
import { readProjectFile } from "../helpers.ts";
import { seedOrders } from "./seed.ts";

test("the six seed orders cover the six statuses", () => {
  const statuses = new Set(seedOrders().map((o) => o.status));
  expect([...statuses].sort()).toEqual([...ORDER_STATUSES].sort());
});

test("a delivery line with and without its optional landmark", () => {
  const clarisse = seedOrders()[0]!.delivery;
  expect(deliveryLine(clarisse)).toBe(
    "Bonamoussadi, derrière le lycée, portail vert (600 12 34 56)",
  );
  const { landmark, ...noLandmark } = clarisse; // rest: all but landmark
  expect(landmark).toBeDefined();
  expect(deliveryLine(noLandmark)).toBe("Bonamoussadi (600 12 34 56)");
});

test("an absent note is omitted, never null", () => {
  const plantain = seedOrders()[0]!.items[1]!;
  expect("note" in plantain).toBe(false);
  expect(readProjectFile("public/data/orders.json")).not.toContain("null");
});
