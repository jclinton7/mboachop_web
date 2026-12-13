import { busy, clickDelay, inChunks } from "../../lab/long-task.ts";

test("one 300 ms task makes the click wait at least 300 ms", async () => {
  const waited = await clickDelay(() => busy(300));
  console.log(`one long task: click waited ${Math.round(waited)} ms`);
  expect(waited).toBeGreaterThanOrEqual(300);
});

test("the same work in 10 ms chunks lets the click in quickly", async () => {
  let work: Promise<void> = Promise.resolve();
  const waited = await clickDelay(() => (work = inChunks(300, 10)));
  console.log(`10 ms chunks:  click waited ${Math.round(waited)} ms`);
  expect(waited).toBeLessThan(100);
  await work; // let the remaining chunks finish before the next test
});
