/**
 * @module vendor-schema
 * @unit Unit 2 — TypeScript for the Browser (RIA 305)
 * @exercise Exercise 2 (ex02): A Vendor Schema
 *
 * Demonstrates runtime boundary validation with Zod (`z.strictObject`),
 * regex patterns for Cameroon phone numbers (`6[0-9]{8}`) and 24-hour times,
 * cross-field `.refine()` validation, and `z.infer` type derivation.
 */
import { z } from "zod";

/** Validates zero-padded 24-hour `"HH:MM"` strings (`00:00`–`23:59`). */
const Time = z.string().regex(/^([01][0-9]|2[0-3]):[0-5][0-9]$/); // HH:MM

/**
 * Strict runtime schema for MboaChop vendor records.
 *
 * Step 1: `z.strictObject` rejects any unexpected/unknown keys at the boundary.
 * Step 2: Validates UUIDs, non-empty strings, Cameroon mobile numbers (`6xxxxxxxx`),
 *         and `"HH:MM"` opening/closing times.
 * Step 3: `.refine()` enforces that `opensAt < closesAt` and attaches any
 *         validation error to `path: ["closesAt"]`.
 */
export const VendorSchema = z
  .strictObject({
    id: z.uuid(),
    name: z.string().min(1),
    kind: z.string().min(1),
    market_id: z.uuid(),
    phone: z.string().regex(/^6[0-9]{8}$/),
    opensAt: Time,
    closesAt: Time,
  })
  .refine((v) => v.opensAt < v.closesAt, {
    message: "closes before it opens",
    path: ["closesAt"],
  });

/** Static TypeScript type inferred directly from `VendorSchema`. */
export type Vendor = z.infer<typeof VendorSchema>;
