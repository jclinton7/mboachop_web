// @vitest-environment node
import { ORDER_STATUSES, type OrderStatus } from "../../model/orders.ts";
import { canCancel, nextStatus, statusLabel } from "../../model/status.ts";

test("every status has a label for the customer", () => {
  const rows = ORDER_STATUSES.map((s) => `${s.padEnd(10)} ${statusLabel(s)}`);
  console.log(rows.join("\n"));
  expect(new Set(rows).size).toBe(6);
});

test("the happy path: created to delivered in four moves", () => {
  const path: OrderStatus[] = ["created"];
  for (let s = nextStatus("created"); s !== null; s = nextStatus(s)) {
    path.push(s);
  }
  expect(path).toEqual(["created", "paid", "progress", "dispatched",
    "delivered"]);
});

test("cancel only from created, paid or progress", () => {
  const cancellable = ORDER_STATUSES.filter(canCancel);
  expect(cancellable).toEqual(["created", "paid", "progress"]);
});
