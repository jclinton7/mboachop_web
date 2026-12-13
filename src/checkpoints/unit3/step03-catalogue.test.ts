import { screen, within } from "@testing-library/dom";
import { renderCatalogue } from "../../widget/catalogue.ts";
import { $ } from "../../widget/dom.ts";
import { plain } from "../helpers.ts";
import { seedProducts } from "../unit2/seed.ts";
import { loadPage } from "./page.ts";

beforeEach(() => {
  loadPage();
  renderCatalogue($(document, "#catalogue"), seedProducts());
});

test("one list item per seed product, cloned from the template", () => {
  const region = screen.getByRole("region", { name: "Products" });
  const items = within(region).getAllByRole("listitem");
  expect(items).toHaveLength(12);
  expect($(items[0], ".name")).toHaveTextContent("Ndolè plantain");
  const price = $<HTMLDataElement>(items[0], ".price");
  expect(price.value).toBe("1500");
  expect(plain(price.textContent)).toBe("1 500 FCFA"); // U+202F folded
});

test("each box and button has its own name", () => {
  const box = screen.getByRole("spinbutton", {
    name: "Quantity of Ndolè plantain",
  });
  expect(box).toHaveValue(1);
  const add = screen.getByRole("button", { name: "Add Ndolè plantain" });
  expect(add).toBeEnabled();
  expect(screen.getAllByRole("button", { name: /^Add / })).toHaveLength(12);
});

test("Bar frais is sold out: its controls are disabled", () => {
  expect(screen.getByRole("button", { name: "Add Bar frais" })).toBeDisabled();
  expect(screen.getByText(/sold out/)).toBeInTheDocument();
});

test("$ fails loudly when the page lacks an element", () => {
  expect(() => $(document, "#basket")).toThrow("missing element: #basket");
});
