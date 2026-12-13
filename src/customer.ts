// Entry of basket.html: load the catalogue, then mount the widget.
import { z } from "zod";
import { fetchJson } from "./lib/fetch-json.ts";
import { PRODUCTS_URL } from "./lib/load-shop.ts";
import { ProductSchema } from "./model/schemas.ts";
import { mountBasketWidget } from "./widget/basket-widget.ts";
import { $ } from "./widget/dom.ts";

fetchJson(PRODUCTS_URL, z.array(ProductSchema))
  .then((products) => mountBasketWidget(document.body, products))
  .catch((error: Error) => {
    $(document, "#status").textContent =
      `Sorry, the products did not load (${error.message}).`;
  });
