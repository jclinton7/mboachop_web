// @vitest-environment node
import { formatFcfa } from "../../lib/money.ts";
import { readProjectFile } from "../helpers.ts";
import { readData } from "./data.ts";

interface PackageJson {
  dependencies: Record<string, string>;
}

test("Unit 1's project is here: formatFcfa prints prices", () => {
  expect(formatFcfa(1500)).toBe("1\u202f500\u00a0FCFA");
});

test("zod is a run-time dependency, pinned exactly", () => {
  const pkg = JSON.parse(readProjectFile("package.json")) as PackageJson;
  expect(pkg.dependencies.zod).toMatch(/^\d+\.\d+\.\d+$/);
});

test.each([
  ["products.json", 12],
  ["orders.json", 6],
  ["vendors.json", 5],
])("public/data/%s holds %i seed records", (file, count) => {
  const data = readData(file);
  expect(Array.isArray(data) && data.length).toBe(count);
});
