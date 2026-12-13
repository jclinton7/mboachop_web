// Checking unknown data by hand: typeof, in and type predicates.
import { ORDER_STATUSES, type OrderStatus } from "./orders.ts";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

// The status of an order sent as JSON text, or an error that says why not.
export function readStatus(json: string): OrderStatus {
  const data: unknown = JSON.parse(json); // JSON.parse returns any
  if (!isRecord(data) || !("status" in data)) {
    throw new TypeError("not an object with a status");
  }
  if (!isOrderStatus(data.status)) {
    throw new TypeError(`unknown status ${JSON.stringify(data.status)}`);
  }
  return data.status; // narrowed to OrderStatus
}
