import { contrast, cssTokens } from "../../a11y/contrast.ts";
import { audit } from "../../a11y/audit.ts";
import { readProjectFile } from "../helpers.ts";
import { clarisse, mountPage } from "./page.ts";

test("the mounted page passes the six automated rules", () => {
  mountPage(clarisse);
  expect(audit(document)).toEqual([]);
});

test("the checker catches a page built from divs", () => {
  document.documentElement.lang = "";
  document.body.innerHTML = `
    <div class="header"><h1>MboaChop</h1></div>
    <h3>Basket</h3>
    <div class="btn" tabindex="2" role="button"></div>
    <input type="number" id="qty"> <input type="number" id="qty">`;
  const found = audit(document);
  console.log(found.map((f) => `${f.rule.padEnd(13)}${f.message}`).join("\n"));
  expect(found.map((f) => f.rule)).toEqual([
    "lang",
    "landmark",
    "heading",
    "name",
    "name",
    "name",
    "tabindex",
    "duplicate-id",
  ]);
});

// #region pairs
const PAIRS = [
  ["ink", "paper", 4.5], // body text
  ["muted", "paper", 4.5], // prices, notes
  ["accent", "paper", 4.5], // headings
  ["on-accent", "accent", 4.5], // a pressed filter button
  ["focus", "paper", 3], // the focus ring: not text, 3:1
] as const;
// #endregion pairs

test("every colour pair of basket.css meets its contrast ratio", () => {
  const tokens = cssTokens(readProjectFile("public/basket.css"));
  const rows = PAIRS.map(([fg, bg, min]) => {
    const ratio = contrast(tokens.get(fg)!, tokens.get(bg)!);
    expect(ratio, `${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
    return `${`${fg} on ${bg}`.padEnd(20)}${ratio.toFixed(2)} : 1 (>= ${min})`;
  });
  console.log(rows.join("\n"));
});

test("the formula's two ends: 21 and 1", () => {
  expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
  expect(contrast("#8a3b00", "#8a3b00")).toBe(1);
});
