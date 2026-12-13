/**
 * @module grade
 * @unit Unit 3 — DOM, Events and Accessibility (RIA 305)
 * @exercise Exercise 1 (ex01): Grade a Colour Pair
 *
 * Demonstrates WCAG 2.x contrast thresholds for normal text (AA >= 4.5:1,
 * AAA >= 7:1) and large text (AA >= 3:1) using `contrast(fg, bg)` from Step 12.
 */
import { contrast } from "./contrast.ts";

/** WCAG contrast conformance tier for a foreground/background colour pair. */
export type Level = "AAA" | "AA" | "AA large text only" | "fail";

/** Graded contrast result with ratio rounded to two decimal places. */
export interface Grade {
  ratio: number; // rounded to 2 decimals
  level: Level;
}

/**
 * Computes and grades the WCAG contrast ratio of two hex colours.
 *
 * Step 1: Compute the raw contrast ratio via `contrast(fg, bg)` and round to 2 decimals.
 * Step 2: Map the rounded ratio to the highest matching WCAG tier:
 *         - `>= 7.0`  -> `"AAA"`
 *         - `>= 4.5`  -> `"AA"`
 *         - `>= 3.0`  -> `"AA large text only"`
 *         - `< 3.0`   -> `"fail"`
 *
 * @param fg - Foreground hex colour (e.g. `"#1b1f23"`).
 * @param bg - Background hex colour (e.g. `"#ffffff"`).
 * @returns `{ ratio, level }` grade object.
 */
export function grade(fg: string, bg: string): Grade {
  const ratio = Math.round(contrast(fg, bg) * 100) / 100;
  const level: Level =
    ratio >= 7
      ? "AAA"
      : ratio >= 4.5
        ? "AA"
        : ratio >= 3
          ? "AA large text only"
          : "fail";
  return { ratio, level };
}
