// @vitest-environment node
import { payClicked } from "../../lab/pay.ts";

test("the order of a click with an await inside", async () => {
  const lines: string[] = [];
  const done = payClicked((line) => lines.push(line));
  lines.push("caller: continues");
  await done;
  await new Promise((resolve) => setTimeout(resolve, 0));
  // #region answer
  expect(lines).toEqual([
    "tap: pay",
    "caller: continues",
    "microtask: disable button",
    "after await: request sent",
    "handler: end",
    "then: receipt drafted",
    "timer: show spinner",
  ]);
  // #endregion answer
});
