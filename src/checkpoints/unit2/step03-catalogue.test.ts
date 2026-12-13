// @vitest-environment node
import { describeProduct, type Product } from "../../model/catalogue.ts";
import { plain } from "../helpers.ts";
import { readData } from "./data.ts";

const products = readData("products.json") as Product[]; // checked in step06

test("the seed holds six meals and six produce", () => {
  const types = products.map((p) => p.type);
  expect(types.filter((t) => t === "Meal")).toHaveLength(6);
  expect(types.filter((t) => t === "Produce")).toHaveLength(6);
});

test("a meal is described by its portion and spice", () => {
  expect(plain(describeProduct(products[0]!))).toBe(
    "Ndolè plantain (SINGLE, spicy): 1 500 FCFA",
  );
});

test("a produce by its unit, and its origin when it has one", () => {
  const kameni = products.filter(
    (p) => p.vendor_id === "56083e36-597c-57f3-a306-be1551638285",
  );
  const lines = kameni.map((p) => plain(describeProduct(p)));
  console.log(lines.join("\n"));
  expect(lines).toContain("Huile d'arachide (per litre): 1 800 FCFA");
});
