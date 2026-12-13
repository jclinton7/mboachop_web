// @vitest-environment node
import type { Meal } from "../../model/catalogue.ts";
import { readStatus } from "../../model/guards.ts";

test("a cast is a promise, not a check", () => {
  const text = '{"name": "Ndolè plantain", "priceFcfa": "1500"}';
  const meal = JSON.parse(text) as Meal; // tsc believes it
  const withDelivery = meal.priceFcfa + 500; // typed number...
  console.log(`priceFcfa + 500 = ${JSON.stringify(withDelivery)}`);
  expect(withDelivery).toBe("1500500"); // ...but a string at run time
});

test("a type guard checks before it narrows", () => {
  expect(readStatus('{"status": "paid"}')).toBe("paid");
  expect(() => readStatus('{"status": "payed"}')).toThrow(
    'unknown status "payed"',
  );
  expect(() => readStatus("[1, 2]")).toThrow("not an object");
});
