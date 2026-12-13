// Order types, written by hand from shared/specs/orders-openapi-v1.1.yaml.
// A property missing from "required" is optional (?): the API omits it
// when it has no value. It never sends null (the platform rule).
import type { Datetime } from "./catalogue.ts";

// #region status
export const ORDER_STATUSES = [
  "created",
  "paid",
  "progress",
  "dispatched",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
// #endregion status

// #region shapes
export interface OrderItem {
  product_id: string;
  quantity: number; // whole, 1 to 100
  note?: string; // up to 140 characters
}

export interface Delivery {
  quarter: string;
  landmark?: string;
  phone: string; // ^6[0-9]{8}$
}

export interface CreateOrder {
  items: OrderItem[]; // 1 to 50 lines
  delivery: Delivery;
}

export type Order = CreateOrder & {
  id: string;
  created: Datetime;
  status: OrderStatus;
};
// #endregion shapes

// #region delivery
// "600123456" -> "600 12 34 56"
export const formatPhone = (phone: string): string =>
  phone.replace(/^(\d{3})(\d{2})(\d{2})(\d{2})$/, "$1 $2 $3 $4");

export function deliveryLine({ quarter, landmark, phone }: Delivery): string {
  const where = landmark === undefined ? quarter : `${quarter}, ${landmark}`;
  return `${where} (${formatPhone(phone)})`;
}
// #endregion delivery
