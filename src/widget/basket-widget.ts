// The basket widget: Unit 2's basket model drawn on the page, changed by
// delegated listeners, and telling the page what happened.
import {
  addItem,
  emptyBasket,
  removeItem,
  setQuantity,
  type Basket,
  type BasketResult,
} from "../basket/basket.ts";
import { priceIndex, totals } from "../basket/totals.ts";
import type { Product } from "../model/catalogue.ts";
import { findParts, renderBasket } from "./basket-view.ts";
import { renderCatalogue } from "./catalogue.ts";
import type { BasketChange } from "./change.ts";
import { connectFocus } from "./focus.ts";
import { connectStatus } from "./messages.ts";
import { applyFilter, initToolbar } from "./toolbar.ts";

export function mountBasketWidget(
  root: HTMLElement,
  products: readonly Product[],
  start: Basket = emptyBasket,
) {
  // #region state
  const parts = findParts(root);
  const byId = new Map(products.map((p) => [p.id, p]));
  const prices = priceIndex(products);
  let basket = start;
  renderCatalogue(parts.catalogue, products);
  renderBasket(parts, basket, products);

  const tell = (detail: BasketChange) =>
    root.dispatchEvent(new CustomEvent("basketchange", { detail }));
  // keep a model result, redraw, then tell the page what happened
  function commit(
    result: BasketResult,
    name: string,
    change: (total: number) => BasketChange,
  ): void {
    if (!result.ok) {
      tell({ kind: "refused", name, error: result.error });
      return;
    }
    basket = result.basket;
    renderBasket(parts, basket, products);
    tell(change(totals(basket, prices).total));
  }
  // #endregion state

  // #region submit
  // ONE listener for every product form, on their common ancestor
  parts.catalogue.addEventListener("submit", (event) => {
    event.preventDefault(); // the default action would reload the page
    const form = event.target as HTMLFormElement;
    const product = byId.get(form.closest("li")?.dataset.productId ?? "");
    if (product === undefined) return;
    const input = form.elements.namedItem("quantity") as HTMLInputElement;
    const quantity = input.valueAsNumber; // NaN when the box is empty
    const { name } = product;
    commit(addItem(basket, product, quantity), name, (total) => ({
      kind: "added", name, quantity, total,
    }));
  });
  // #endregion submit

  // #region clicks
  parts.lines.addEventListener("click", (event) => {
    // the target may be the <span> inside a button: climb to the button
    const button = (event.target as Element).closest("button");
    const li = button?.closest("li");
    const product = byId.get(li?.dataset.productId ?? "");
    if (!button || !li || !product) return;
    const { id, name } = product;
    if (button.dataset.action === "remove") {
      const index = [...parts.lines.children].indexOf(li);
      const result = { ok: true, basket: removeItem(basket, id) } as const;
      return commit(result, name, (total) => ({
        kind: "removed", name, index, total,
      }));
    }
    const step = button.dataset.action === "increase" ? 1 : -1;
    const now = basket.find((l) => l.productId === id)?.quantity ?? 0;
    const quantity = now + step;
    commit(setQuantity(basket, id, quantity), name, (total) => ({
      kind: "changed", name, quantity, total,
    }));
  });
  // #endregion clicks

  // #region toolbar
  initToolbar(parts.toolbar, (filter) => applyFilter(parts.catalogue, filter));
  // #endregion toolbar
  // #region status
  connectStatus(root, parts.status);
  // #endregion status
  // #region focus
  connectFocus(root, parts.lines, parts.heading);
  // #endregion focus
  return { basket: () => basket, parts };
}
