/**
 * @module images
 * @unit Unit 3 — DOM, Events and Accessibility (RIA 305)
 * @exercise Exercise 2 (ex02): An `img` Alt Rule
 *
 * Demonstrates extending the automated accessibility audit (`src/a11y/audit.ts`)
 * with a seventh rule verifying that every `<img>` element has an `alt`
 * attribute (`alt=""` is valid for decorative images; missing `alt` is a failure).
 */
import type { Finding } from "./audit.ts";

/**
 * Scans `doc` for `<img>` elements missing an `alt` attribute.
 *
 * Step 1: Query `img:not([alt])` so decorative images with `alt=""` pass.
 * Step 2: Map each offending element to a `Finding` with `rule: "alt"`.
 *
 * @param doc - DOM `Document` to audit.
 * @returns Array of accessibility findings for images missing `alt`.
 */
export function imageFindings(doc: Document): Finding[] {
  return [...doc.querySelectorAll("img:not([alt])")].map((img) => ({
    rule: "alt",
    message: `<img src="${img.getAttribute("src")}"> has no alt`,
  }));
}
