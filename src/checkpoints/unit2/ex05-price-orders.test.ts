// @vitest-environment node
import { ORDERS_URL, PRODUCTS_URL } from "../../lib/load-shop.ts";
import { priceOrders, row } from "../../lib/price-orders.ts";
import { plain } from "../helpers.ts";
import { fakeFetch, jsonFile } from "./fake-fetch.ts";

const routes = {
  [PRODUCTS_URL]: jsonFile("products.json"),
  [ORDERS_URL]: jsonFile("orders.json"),
};

test("every seed order priced, oldest first", async () => {
  const priced = await priceOrders(fakeFetch(routes));
  if (!priced.ok) throw new Error(priced.message);
  const lines = priced.data.map((o) => plain(row(o)));
  console.log(lines.join("\n"));
  expect(priced.data.map((o) => o.total)).toEqual(
    [2100, 6500, 6000, 4000, 3500, 5300],
  );
});

test("a failed load is passed on, not priced", async () => {
  const priced = await priceOrders(fakeFetch({}));
  expect(priced).toMatchObject({ ok: false, problem: "network" });
});
