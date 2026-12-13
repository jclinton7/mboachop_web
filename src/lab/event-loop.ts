// What runs when? A click handler on the menu page, written to show
// the order of synchronous code, microtasks and tasks.
export function addToBasketClicked(log: (line: string) => void): Promise<void> {
  log("handler: start");
  setTimeout(() => log("task: send analytics ping"), 0);
  Promise.resolve().then(() => log("microtask: basket saved"));
  queueMicrotask(() => log("microtask: badge updated"));
  log("handler: end");
  // Resolve once the timer above has run, so a test can await everything.
  return new Promise((resolve) => setTimeout(resolve, 0));
}
