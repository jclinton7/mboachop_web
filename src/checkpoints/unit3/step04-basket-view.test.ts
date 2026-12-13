import { screen, within } from "@testing-library/dom";
import { emptyBasket } from "../../basket/basket.ts";
import { findParts, renderBasket } from "../../widget/basket-view.ts";
import { $ } from "../../widget/dom.ts";
import { plain } from "../helpers.ts";
import { seedProducts } from "../unit2/seed.ts";
import { clarisse, loadPage, ndole } from "./page.ts";

const total = (key: string) =>
  plain($(document, `[data-total="${key}"]`).textContent);
const lines = () =>
  within(screen.getByRole("list", { name: "Basket" })).queryAllByRole(
    "listitem",
  );

beforeEach(loadPage);

test("Clarisse's basket: two lines and the totals", () => {
  renderBasket(findParts(document), clarisse, seedProducts());
  expect(lines().map((li) => plain($(li, ".name").textContent))).toEqual([
    "Ndolè plantain",
    "Régime de plantain",
  ]);
  expect(plain($(lines()[0], ".amount").textContent)).toBe("3 000 FCFA");
  expect([total("items"), total("delivery"), total("total")]).toEqual([
    "5 500 FCFA",
    "500 FCFA",
    "6 000 FCFA",
  ]);
  expect(screen.getByText("Your basket is empty.")).not.toBeVisible();
});

test("an empty basket says so and costs nothing", () => {
  renderBasket(findParts(document), emptyBasket, seedProducts());
  expect(screen.getByText("Your basket is empty.")).toBeVisible();
  expect(lines()).toHaveLength(0);
  expect(total("total")).toBe("0 FCFA");
});

test("a second render updates the lines in place", () => {
  const parts = findParts(document);
  renderBasket(parts, clarisse, seedProducts());
  const [first] = lines();
  renderBasket(parts, [{ productId: ndole.id, quantity: 3 }], seedProducts());
  expect(lines()).toEqual([first]); // the same <li>, not a copy
  expect($(first, ".quantity")).toHaveTextContent("3");
});
