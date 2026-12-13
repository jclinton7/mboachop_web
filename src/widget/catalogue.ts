// The product list: one <li> per product, cloned from #product-template.
import { formatFcfa } from "../lib/money.ts";
import type { Product } from "../model/catalogue.ts";
import { $, cloneTemplate } from "./dom.ts";

// #region item
function productItem(product: Product): HTMLLIElement {
  const li = cloneTemplate<HTMLLIElement>("product-template");
  li.dataset.productId = product.id; // data-product-id="c0179be2-..."
  li.dataset.type = product.type; // used by the filter (Step 9)
  $(li, ".name").textContent = product.name; // text, never HTML
  const price = $<HTMLDataElement>(li, ".price");
  price.value = String(product.priceFcfa);
  price.textContent = formatFcfa(product.priceFcfa);
  // hidden words that make each label and button name unique
  $(li, "label .for").textContent = ` of ${product.name}`;
  $(li, "button .for").textContent = ` ${product.name}`;
  if (!product.available) {
    $<HTMLInputElement>(li, "input").disabled = true;
    $<HTMLButtonElement>(li, "button").disabled = true;
    price.textContent += " (sold out)";
  }
  return li;
}

export function renderCatalogue(
  list: HTMLElement,
  products: readonly Product[],
): void {
  list.replaceChildren(...products.map(productItem));
}
// #endregion item
