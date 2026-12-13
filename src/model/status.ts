// What the customer app does with each order status. A switch that
// handles every member of the union, checked by the compiler.
import type { OrderStatus } from "./orders.ts";

// #region never
export function assertNever(value: never): never {
  throw new Error(`unexpected value ${String(value)}`);
}
// #endregion never

// #region label
export function statusLabel(status: OrderStatus): string {
  switch (status) {
    case "created":
      return "Waiting for payment";
    case "paid":
      return "Paid, sent to the vendor";
    case "progress":
      return "Being prepared";
    case "dispatched":
      return "With the rider";
    case "delivered":
      return "Delivered";
    case "cancelled":
      return "Cancelled";
    default:
      return assertNever(status); // status is never here
  }
}
// #endregion label

// #region machine
// The binding state machine: created -> paid -> progress -> dispatched
// -> delivered; cancel from created, paid or progress.
const NEXT: Record<OrderStatus, OrderStatus | null> = {
  created: "paid",
  paid: "progress",
  progress: "dispatched",
  dispatched: "delivered",
  delivered: null,
  cancelled: null,
};

export const nextStatus = (status: OrderStatus): OrderStatus | null =>
  NEXT[status];

export const canCancel = (status: OrderStatus): boolean =>
  status === "created" || status === "paid" || status === "progress";
// #endregion machine
