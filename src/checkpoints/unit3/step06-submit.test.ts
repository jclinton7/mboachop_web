import { screen, within } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import type { BasketChange } from "../../widget/change.ts";
import { mountPage, ndole } from "./page.ts";

const box = () =>
  screen.getByRole("spinbutton", { name: "Quantity of Ndolè plantain" });
const lines = () =>
  within(screen.getByRole("list", { name: "Basket" })).queryAllByRole(
    "listitem",
  );

test("type 2, press Add: one line with quantity 2", async () => {
  const widget = mountPage();
  const user = userEvent.setup();
  await user.clear(box());
  await user.type(box(), "2");
  await user.click(screen.getByRole("button", { name: "Add Ndolè plantain" }));
  expect(widget.basket()).toEqual([{ productId: ndole.id, quantity: 2 }]);
  expect(lines()).toHaveLength(1);
});

test("Enter in the box submits the form too", async () => {
  const widget = mountPage();
  await userEvent.type(box(), "{Enter}");
  expect(widget.basket()).toEqual([{ productId: ndole.id, quantity: 1 }]);
});

test("the default action is prevented: the page stays", async () => {
  mountPage();
  const submits: boolean[] = [];
  document.addEventListener("submit", (e) => submits.push(e.defaultPrevented));
  await userEvent.type(box(), "{Enter}");
  expect(submits).toEqual([true]);
});

test("every add is told with a basketchange event", async () => {
  mountPage();
  const told: BasketChange[] = [];
  document.body.addEventListener("basketchange", (e) => told.push(e.detail));
  const user = userEvent.setup();
  await user.type(box(), "{Backspace}2{Enter}");
  await user.type(box(), "{Backspace}0{Enter}"); // refused by the model
  expect(told).toEqual([
    { kind: "added", name: "Ndolè plantain", quantity: 2, total: 3500 },
    {
      kind: "refused",
      name: "Ndolè plantain",
      error: "QUANTITY_OUT_OF_RANGE",
    },
  ]);
  expect(lines()).toHaveLength(1); // the refused add changed nothing
});
