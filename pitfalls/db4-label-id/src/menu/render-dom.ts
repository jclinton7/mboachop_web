import type { MenuItem, VendorMenu } from "../lib/menu.ts";
import { formatFcfa } from "../lib/money.ts";
import { formatPhone, tagline } from "../lib/text.ts";

// #region helpers
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text; // text, never HTML
  return node;
}

function row(item: MenuItem): HTMLLIElement {
  const price = el("data", formatFcfa(item.priceFcfa));
  price.value = String(item.priceFcfa);
  const li = el("li");
  li.append(el("span", item.name), " ", price);
  return li;
}
// #endregion helpers

// #region render
export function renderMenu(root: HTMLElement, menu: VendorMenu): void {
  const header = el("header");
  header.append(el("h1", menu.vendor.name), el("p", tagline(menu)));

  const title = el("h2", "Menu");
  title.id = "menu-heading";
  const rows = menu.items.map((item) => ({ item, li: row(item) }));
  const list = el("ul");
  list.setAttribute("aria-labelledby", "menu-title");
  list.append(...rows.map(({ li }) => li));

  const spicy = el("button", "Spicy only");
  spicy.type = "button";
  spicy.setAttribute("aria-pressed", "false");
  spicy.addEventListener("click", () => {
    const on = spicy.getAttribute("aria-pressed") !== "true";
    spicy.setAttribute("aria-pressed", String(on));
    for (const { item, li } of rows) li.hidden = on && !item.spicy;
  });

  const main = el("main");
  main.append(title, spicy, list);
  const footer = el("footer");
  footer.append(el("p", `Order by phone: ${formatPhone(menu.vendor.phone)}`));
  root.replaceChildren(header, main, footer);
}
// #endregion render
