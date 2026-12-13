// @vitest-environment node
import { z } from "zod";
import { VendorSchema } from "../../model/vendor-schema.ts";
import { readData } from "./data.ts";

const vendors = z.array(VendorSchema).parse(readData("vendors.json"));
const suzanne = vendors[0]!;

test("the five seed vendors are valid", () => {
  expect(vendors.map((v) => v.name)).toContain("Chez Maman Suzanne");
});

test.each([
  [{ opensAt: "6:30" }, "opensAt"],
  [{ closesAt: "24:00" }, "closesAt"],
  [{ opensAt: "22:00" }, "closesAt"], // opens after closing
  [{ phone: "60010001" }, "phone"],
  [{ market_id: undefined }, "market_id"],
])("%o is refused at %s", (change, path) => {
  const result = VendorSchema.safeParse({ ...suzanne, ...change });
  expect(result.error?.issues[0]?.path).toEqual([path]);
});
