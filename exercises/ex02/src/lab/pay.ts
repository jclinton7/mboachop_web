// Arnaud taps "Pay with mobile money". In what order do the lines print?
export async function payClicked(log: (line: string) => void): Promise<void> {
  log("tap: pay");
  setTimeout(() => log("timer: show spinner"), 0);
  queueMicrotask(() => log("microtask: disable button"));
  await Promise.resolve();
  log("after await: request sent");
  Promise.resolve().then(() => log("then: receipt drafted"));
  log("handler: end");
}
