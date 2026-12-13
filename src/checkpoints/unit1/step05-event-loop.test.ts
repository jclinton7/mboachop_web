// @vitest-environment node
import { addToBasketClicked } from "../../lab/event-loop.ts";

test("sync code, then microtasks, then the next task", async () => {
  const lines: string[] = [];
  const done = addToBasketClicked((line) => lines.push(line));
  expect(lines).toEqual(["handler: start", "handler: end"]);
  await done;
  console.log(lines.join("\n"));
  expect(lines).toEqual([
    "handler: start",
    "handler: end",
    "microtask: basket saved",
    "microtask: badge updated",
    "task: send analytics ping",
  ]);
});
