// Zod schemas: the same contracts, checked at run time. Each annotation
// (z.ZodType<Product>, ...) makes tsc prove that the schema produces
// exactly the hand-written type.
import { z } from "zod";
import type { Product } from "./catalogue.ts";
import {
  ORDER_STATUSES,
  type CreateOrder,
  type Order,
} from "./orders.ts";

// #region catalogue
const Id = z.uuid();
const Money = z.int().nonnegative();
const Datetime = z.iso.datetime(); // UTC with "Z" only
const MeasureUnit = z.enum(
  ["KILOGRAM", "GRAM", "LITRE", "PIECE", "BUNCH", "BASKET"],
);
const common = {
  id: Id,
  name: z.string().min(1),
  priceFcfa: Money,
  vendor_id: Id,
  available: z.boolean(),
  lastUpdated: Datetime,
};

const MealSchema = z.strictObject({
  type: z.literal("Meal"),
  ...common,
  portion: z.enum(["SINGLE", "DOUBLE", "FAMILY"]),
  ingredients: z.array(z.strictObject({
    ingredient_id: Id,
    quantity: z.number().positive(),
    unit: MeasureUnit,
  })),
  spicy: z.boolean(),
  servedHot: z.boolean(),
});

const ProduceSchema = z.strictObject({
  type: z.literal("Produce"),
  ...common,
  unit: MeasureUnit,
  origin: z.string().nullable(), // present, a string or null
  organic: z.boolean(),
});

export const ProductSchema: z.ZodType<Product> = z.discriminatedUnion(
  "type",
  [MealSchema, ProduceSchema],
);
// #endregion catalogue

// #region orders
const OrderItemSchema = z.strictObject({
  product_id: Id,
  quantity: z.int().min(1).max(100),
  note: z.string().max(140).optional(), // absent or a string, never null
});

const DeliverySchema = z.strictObject({
  quarter: z.string().min(1).max(60),
  landmark: z.string().max(140).optional(),
  phone: z.string().regex(/^6[0-9]{8}$/),
});

export const CreateOrderSchema: z.ZodType<CreateOrder> = z.strictObject({
  items: z.array(OrderItemSchema).min(1).max(50),
  delivery: DeliverySchema,
});

const OrderShape = z.strictObject({
  id: Id,
  created: Datetime,
  status: z.enum(ORDER_STATUSES),
  items: z.array(OrderItemSchema).min(1),
  delivery: DeliverySchema,
});
export const OrderSchema: z.ZodType<Order> = OrderShape;

// The seed stores who ordered (user_id); the v1.1 API does not send it.
export const StoredOrderSchema = OrderShape.extend({ user_id: Id });
export type StoredOrder = z.infer<typeof StoredOrderSchema>;
// #endregion orders
