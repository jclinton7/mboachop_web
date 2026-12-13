import { grade } from "../../a11y/grade.ts";

test.each([
  ["#1b1b1b", "#fffdf7", "AAA"], // --ink on --paper
  ["#5c5c5c", "#fffdf7", "AA"], // --muted on --paper
  ["#767676", "#ffffff", "AA"], // the lightest grey that passes on white
  ["#949494", "#ffffff", "AA large text only"],
  ["#999999", "#fffdf7", "fail"], // Step 12's pitfall
  ["#cccccc", "#ffffff", "fail"],
])("%s on %s is %s", (fg, bg, level) => {
  expect(grade(fg, bg).level).toBe(level);
});

test("the ratio is rounded to two decimals", () => {
  expect(grade("#5c5c5c", "#fffdf7").ratio).toBe(6.57);
});
