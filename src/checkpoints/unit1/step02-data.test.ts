// @vitest-environment node
import { formatFcfa } from "../../lib/money.ts";
import { readMenu } from "../helpers.ts";

const menu = readMenu();

test("the file holds Chez Maman Suzanne and her market", () => {
  expect(menu.vendor.name).toBe("Chez Maman Suzanne");
  expect(menu.market.name).toBe("Marché de Mboppi");
});

test("four meals, each priced in whole FCFA", () => {
  expect(menu.items).toHaveLength(4);
  for (const item of menu.items) {
    expect(Number.isInteger(item.priceFcfa), item.name).toBe(true);
  }
});

test("prices print the house way: 1 500 FCFA", () => {
  expect(formatFcfa(1500)).toBe("1 500 FCFA");
  expect(formatFcfa(500)).toBe("500 FCFA");
});
