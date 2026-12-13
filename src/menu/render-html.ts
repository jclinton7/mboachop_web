import type { MenuItem, VendorMenu } from "../lib/menu.ts";
import { formatFcfa } from "../lib/money.ts";
import { formatPhone, tagline } from "../lib/text.ts";

// #region escape
const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

// Data becomes text, never markup: "<" in a name must not open a tag.
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ENTITIES[char] ?? char);
}
// #endregion escape

// #region row
function row(item: MenuItem): string {
  const price = formatFcfa(item.priceFcfa);
  return `        <li>
          <span>${escapeHtml(item.name)}</span>
          <data value="${item.priceFcfa}">${price}</data>
        </li>`;
}
// #endregion row

// #region page
export function renderMenuPage(menu: VendorMenu): string {
  const name = escapeHtml(menu.vendor.name);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${name} | MboaChop</title>
    <link rel="stylesheet" href="/menu.css" />
  </head>
  <body>
    <header>
      <h1>${name}</h1>
      <p>${escapeHtml(tagline(menu))}</p>
    </header>
    <main>
      <h2 id="menu-title">Menu</h2>
      <ul aria-labelledby="menu-title">
${menu.items.map(row).join("\n")}
      </ul>
    </main>
    <footer>
      <p>Order by phone: ${formatPhone(menu.vendor.phone)}</p>
    </footer>
  </body>
</html>
`;
}
// #endregion page
