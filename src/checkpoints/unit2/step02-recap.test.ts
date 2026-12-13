// @vitest-environment node
import {
  PriceList,
  cheapestFirst,
  label,
  totalOf,
  withPrice,
} from "../../lab/recap.ts";
import { readMenu } from "../helpers.ts";

const meals = readMenu().items; // Chez Maman Suzanne's four meals

test("destructuring and rest: the cheapest meal, then the others", () => {
  const [cheapest, others] = cheapestFirst(meals);
  expect(label(cheapest)).toBe("Beignets-haricot-bouillie (500)");
  expect(others).toHaveLength(3);
  expect(meals[0]?.name).toBe("Ndolè plantain"); // the input is untouched
});

test("object spread makes a changed copy", () => {
  const ndole = meals[0]!;
  const promo = withPrice(ndole, 1300);
  expect([promo.priceFcfa, ndole.priceFcfa]).toEqual([1300, 1500]);
});

test("a class with an iterator works with for...of and spread", () => {
  const list = new PriceList();
  for (const meal of meals) list.add(meal);
  console.log([...list].map(label).join("\n"));
  expect(totalOf(list)).toBe(4000);
});
