// @vitest-environment node
import { z } from "zod";
import {
  fetchJson,
  HttpError,
  InvalidBodyError,
} from "../../lib/fetch-json.ts";
import { ProductSchema } from "../../model/schemas.ts";
import { fakeFetch, jsonFile } from "./fake-fetch.ts";

const url = "/data/products.json";
const Products = z.array(ProductSchema);

test("T is inferred from the schema: Product[]", async () => {
  const fetchFn = fakeFetch({ [url]: jsonFile("products.json") });
  const products = await fetchJson(url, Products, fetchFn);
  expectTypeOf(products).toEqualTypeOf<z.infer<typeof Products>>();
  expect(products.filter((p) => p.type === "Produce")).toHaveLength(6);
});

test("an error status becomes an HttpError", async () => {
  const notFound = () => new Response("", { status: 404 });
  const fetchFn = fakeFetch({ [url]: notFound });
  await expect(fetchJson(url, Products, fetchFn)).rejects.toThrow(HttpError);
});

test("HTML instead of JSON becomes an InvalidBodyError", async () => {
  const fetchFn = fakeFetch({ [url]: () => new Response("<!doctype html>") });
  await expect(fetchJson(url, Products, fetchFn)).rejects.toThrow(
    new InvalidBodyError(url, "it is not JSON"),
  );
});

test("JSON of the wrong shape is refused with the reasons", async () => {
  const body = JSON.stringify([{ type: "Meal", name: "Ndolè plantain" }]);
  const fetchFn = fakeFetch({ [url]: () => new Response(body) });
  const error: unknown = await fetchJson(url, Products, fetchFn).catch(
    (e: unknown) => e,
  );
  console.log(String(error).split("\n").slice(0, 5).join("\n"));
  expect(error).toBeInstanceOf(InvalidBodyError);
});
