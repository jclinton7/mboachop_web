// @vitest-environment node
import { z } from "zod";
import {
  CreateOrderSchema,
  OrderSchema,
  ProductSchema,
  StoredOrderSchema,
} from "../../model/schemas.ts";
import { readData } from "./data.ts";
import { seedOrders, seedProducts } from "./seed.ts";

const errorsOf = (schema: z.ZodType, value: unknown): string => {
  const result = schema.safeParse(value);
  return result.success ? "valid" : z.prettifyError(result.error);
};

test("every seed product and every stored order is valid", () => {
  const products = z.array(ProductSchema).parse(readData("products.json"));
  const orders = z.array(StoredOrderSchema).parse(readData("orders.json"));
  expect([products.length, orders.length]).toEqual([12, 6]);
});

test("a stored order is not an API response: user_id is extra", () => {
  expect(errorsOf(OrderSchema, seedOrders()[0])).toBe(
    '✖ Unrecognized key: "user_id"',
  );
});

test("a damaged product: every problem, with its path", () => {
  const ndole = { ...seedProducts()[0], priceFcfa: "1500", portion: "LARGE" };
  console.log(errorsOf(ProductSchema, ndole));
  expect(errorsOf(ProductSchema, ndole)).toContain("at portion");
});

test("a request with null and a short phone is refused", () => {
  const body = {
    items: [{ product_id: seedProducts()[4]!.id, quantity: 1, note: null }],
    delivery: { quarter: "Deïdo", phone: "6001234" },
  };
  console.log(errorsOf(CreateOrderSchema, body));
  expect(errorsOf(CreateOrderSchema, body)).toContain("received null");
});
