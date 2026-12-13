// @vitest-environment node
import { mealsFor } from "../../model/filters.ts";
import { seedProducts } from "./seed.ts";

test("Clarisse: no chilli, at most 1 000 FCFA", () => {
  const meals = mealsFor(seedProducts(), { spicy: false, maxPrice: 1000 });
  // .portion needs no narrowing: the result is Meal[]
  expect(meals.map((m) => `${m.name} ${m.portion}`)).toEqual([
    "Koki et plantain SINGLE",
    "Beignets-haricot-bouillie SINGLE",
  ]);
});

test("no filter: every available meal", () => {
  expect(mealsFor(seedProducts())).toHaveLength(6);
});
