// @vitest-environment node
import { isOpenAt } from "../../lib/opening.ts";
import { readMenu } from "../helpers.ts";

const { vendor } = readMenu(); // Chez Maman Suzanne, 06:30–21:00

test.each(["06:30", "12:00", "20:59"])("open at %s", (time) => {
  expect(isOpenAt(vendor, time)).toBe(true);
});

test.each(["05:59", "21:00", "21:30"])("closed at %s", (time) => {
  expect(isOpenAt(vendor, time)).toBe(false);
});
