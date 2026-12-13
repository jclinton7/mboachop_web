// npm run seed: check the seed files against the schemas, as a server
// response would be checked, and print what the boundary says.
import { readFileSync } from "node:fs";
import { z } from "zod";
import {
  OrderSchema,
  ProductSchema,
  StoredOrderSchema,
} from "../src/model/schemas.ts";

const read = (file: string): unknown =>
  JSON.parse(readFileSync(`public/data/${file}`, "utf8"));

function check(title: string, schema: z.ZodType, data: unknown): void {
  const result = z.array(schema).safeParse(data);
  if (result.success) {
    console.log(`${title}: ${result.data.length} valid`);
    return;
  }
  const first = result.error.issues.slice(0, 2);
  console.log(`${title}: ${result.error.issues.length} problems, first:`);
  for (const issue of first) {
    console.log(`  [${issue.path.join(".")}] ${issue.message}`);
  }
}

check("products.json as Product[]", ProductSchema, read("products.json"));
check("orders.json as StoredOrder[]", StoredOrderSchema, read("orders.json"));
check("orders.json as API Order[]", OrderSchema, read("orders.json"));
