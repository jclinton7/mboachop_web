/**
 * @module filters
 * @unit Unit 2 — TypeScript for the Browser (RIA 305)
 * @exercise Exercise 1 (ex01): Meals Clarisse Can Afford
 *
 * Demonstrates TypeScript user-defined type predicates (`product is Meal`)
 * to narrow a discriminated union (`Product = Meal | Produce`), combined with
 * optional filter criteria (`MealFilter`).
 */
import type { Money, Meal, Product } from "./catalogue.ts";

/**
 * Type guard narrowing a `Product` union member to `Meal`.
 *
 * Step 1: Check the discriminant property `product.type === "Meal"`.
 * Step 2: When used inside `products.filter(isMeal)`, TypeScript narrows the
 *         resulting array type from `Product[]` to `Meal[]`.
 */
export const isMeal = (product: Product): product is Meal =>
  product.type === "Meal";

/** Optional filter criteria for selecting available meals. */
export interface MealFilter {
  /** If provided, restricts results to spicy (`true`) or non-spicy (`false`) meals. */
  spicy?: boolean; // absent: either
  /** If provided, restricts results to meals with `priceFcfa <= maxPrice`. */
  maxPrice?: Money; // absent: any price
}

/**
 * Returns all currently available meals matching the optional `MealFilter`.
 *
 * Step 1: Narrow `products` to `Meal[]` via `isMeal`.
 * Step 2: Keep only `available` meals.
 * Step 3: Apply `spicy` and `maxPrice` filters only when defined (`!== undefined`).
 *
 * @param products - Full catalogue list (`Meal | Produce`).
 * @param filter - Optional spiciness and budget constraints.
 * @returns Filtered list of `Meal` items.
 */
export function mealsFor(
  products: readonly Product[],
  { spicy, maxPrice }: MealFilter = {},
): Meal[] {
  return products
    .filter(isMeal)
    .filter((m) => m.available)
    .filter((m) => spicy === undefined || m.spicy === spicy)
    .filter((m) => maxPrice === undefined || m.priceFcfa <= maxPrice);
}
