// A long task freezes the page: nothing else runs until it returns.

// Keep the main thread busy for `ms` milliseconds (stands in for, say,
// sorting every product of every market on a slow phone).
export function busy(ms: number): void {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // spin
  }
}

// #region chunks
// The same total work cut into short tasks. Each setTimeout ends the
// current task, so a waiting click can run between two chunks.
export function inChunks(totalMs: number, chunkMs: number): Promise<void> {
  return new Promise((resolve) => {
    let left = totalMs;
    const step = () => {
      busy(Math.min(chunkMs, left));
      left -= chunkMs;
      if (left > 0) setTimeout(step, 0);
      else resolve();
    };
    step();
  });
}
// #endregion chunks

// #region delay
// Queue some work, then a click on "Add to basket"; resolve with how many
// milliseconds the click waited before its handler ran.
export function clickDelay(work: () => unknown): Promise<number> {
  return new Promise((resolve) => {
    const button = document.createElement("button");
    const queuedAt = performance.now();
    button.addEventListener("click", () => {
      resolve(performance.now() - queuedAt);
    });
    setTimeout(work, 0); // the work's task is first in the queue...
    setTimeout(() => button.click(), 0); // ...the customer's tap is next
  });
}
// #endregion delay
