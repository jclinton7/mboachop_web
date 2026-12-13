// @vitest-environment node
import { loadShop, ORDERS_URL, PRODUCTS_URL } from "../../lib/load-shop.ts";
import { fakeFetch, jsonFile, type Route } from "./fake-fetch.ts";

const products = jsonFile("products.json");
const orders = jsonFile("orders.json");

test("both files load: 12 products, 6 orders", async () => {
  const routes = { [PRODUCTS_URL]: products, [ORDERS_URL]: orders };
  const loaded = await loadShop(fakeFetch(routes));
  if (!loaded.ok) throw new Error(loaded.message); // narrows loaded
  expect(loaded.data.products).toHaveLength(12);
  expect(loaded.data.orders).toHaveLength(6);
});

test("Promise.all starts both requests before either ends", async () => {
  const log: string[] = [];
  const slow = (name: string, route: Route): Route => async () => {
    log.push(`start ${name}`);
    await new Promise((resolve) => setTimeout(resolve, 50));
    log.push(`end ${name}`);
    return route();
  };
  await loadShop(fakeFetch({
    [PRODUCTS_URL]: slow("products", products),
    [ORDERS_URL]: slow("orders", orders),
  }));
  console.log(log.join(", "));
  expect(log.slice(0, 2)).toEqual(["start products", "start orders"]);
});

const down: Route = () => new Response("", { status: 503 });
test.each([
  ["network", {}], // no route answers: fetch rejects
  ["http", { [PRODUCTS_URL]: products, [ORDERS_URL]: down }],
  ["invalid", { [PRODUCTS_URL]: orders, [ORDERS_URL]: orders }],
])("problem %s: a value, not a crash", async (problem, routes) => {
  const loaded = await loadShop(fakeFetch(routes));
  expect(loaded).toMatchObject({ ok: false, problem });
});

test("a bug is not hidden as a failure", async () => {
  const broken: typeof fetch = async () => {
    throw new RangeError("bug in our code");
  };
  await expect(loadShop(broken)).rejects.toThrow("bug in our code");
});
