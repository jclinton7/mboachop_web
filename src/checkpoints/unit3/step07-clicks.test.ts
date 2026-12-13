import { screen, within } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { $ } from "../../widget/dom.ts";
import { plain } from "../helpers.ts";
import { clarisse, mountPage, plantain } from "./page.ts";

const more = () =>
  screen.getByRole("button", { name: "One more Ndolè plantain" });
const fewer = () =>
  screen.getByRole("button", { name: "One fewer Ndolè plantain" });
const quantity = () => $(more().closest("li")!, ".quantity").textContent;
const total = () => plain($(document, '[data-total="total"]').textContent);

test("+ and - change the quantity, the line and the total", async () => {
  mountPage(clarisse);
  const user = userEvent.setup();
  await user.click(more());
  expect([quantity(), total()]).toEqual(["3", "7 500 FCFA"]);
  await user.click(fewer());
  await user.click(fewer());
  expect([quantity(), total()]).toEqual(["1", "4 500 FCFA"]);
});

test("a click on the '+' icon inside the button counts too", async () => {
  mountPage(clarisse);
  await userEvent.click(within(more()).getByText("+"));
  expect(quantity()).toBe("3");
});

test("'-' at 1 is refused by the model: the line stays", async () => {
  const widget = mountPage([{ productId: plantain.id, quantity: 1 }]);
  const button = screen.getByRole("button", {
    name: "One fewer Régime de plantain",
  });
  await userEvent.click(button);
  expect(widget.basket()).toEqual([{ productId: plantain.id, quantity: 1 }]);
});

test("Remove takes the line out", async () => {
  const widget = mountPage(clarisse);
  await userEvent.click(
    screen.getByRole("button", { name: "Remove Régime de plantain" }),
  );
  expect(widget.basket()).toHaveLength(1);
  expect(total()).toBe("3 500 FCFA");
});

test("the button you pressed keeps the focus after the redraw", async () => {
  mountPage(clarisse);
  const button = more();
  await userEvent.click(button);
  expect(button).toHaveFocus();
});
