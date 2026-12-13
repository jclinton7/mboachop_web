// The basket on the page, drawn from Unit 2's model. Lines are updated in
// place, never rebuilt: a button that has the focus keeps it.
import type { Basket, BasketLine } from "../basket/basket.ts";
import { priceIndex, totals } from "../basket/totals.ts";
import { formatFcfa } from "../lib/money.ts";
import type { Product } from "../model/catalogue.ts";
import { $, cloneTemplate } from "./dom.ts";

// #region parts
// Every element the widget touches, found once.
export function findParts(root: ParentNode) {
  return {
    toolbar: $(root, '[role="toolbar"]'),
    catalogue: $(root, "#catalogue"),
    heading: $(root, "#basket-title"),
    empty: $(root, ".empty"),
    lines: $(root, "#lines"),
    totals: $(root, ".totals"),
    status: $(root, "#status"),
  };
}
export type Parts = ReturnType<typeof findParts>;
// #endregion parts

// #region line
function newLine(product: Product): HTMLLIElement {
  const li = cloneTemplate<HTMLLIElement>("line-template");
  li.dataset.productId = product.id;
  $(li, ".name").textContent = product.name;
  const label = (action: string, text: string) =>
    $(li, `[data-action="${action}"]`).setAttribute("aria-label", text);
  label("decrease", `One fewer ${product.name}`);
  label("increase", `One more ${product.name}`);
  $(li, ".for").textContent = ` ${product.name}`;
  return li;
}

function fillLine(li: HTMLElement, line: BasketLine, price: number): void {
  $(li, ".quantity").textContent = String(line.quantity);
  const amount = $<HTMLDataElement>(li, ".amount");
  amount.value = String(price * line.quantity);
  amount.textContent = formatFcfa(price * line.quantity);
}
// #endregion line

// #region render
export function renderBasket(
  parts: Parts,
  basket: Basket,
  products: readonly Product[],
): void {
  const byId = new Map(products.map((p) => [p.id, p]));
  const prices = priceIndex(products);
  const kept = new Set(basket.map((line) => line.productId));
  for (const li of parts.lines.querySelectorAll<HTMLElement>("li")) {
    if (!kept.has(li.dataset.productId ?? "")) li.remove(); // gone
  }
  for (const line of basket) {
    const product = byId.get(line.productId);
    if (product === undefined) throw new Error(`unknown ${line.productId}`);
    const selector = `li[data-product-id="${line.productId}"]`;
    let li = parts.lines.querySelector<HTMLElement>(selector);
    if (li === null) li = parts.lines.appendChild(newLine(product)); // new
    fillLine(li, line, product.priceFcfa);
  }
  parts.empty.hidden = basket.length > 0;
  const sum = totals(basket, prices);
  for (const key of ["items", "delivery", "total"] as const) {
    const cell = $(parts.totals, `[data-total="${key}"]`);
    cell.textContent = formatFcfa(sum[key]);
  }
}
// #endregion render
