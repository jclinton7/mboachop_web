import { screen } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { connectDeleteKey } from "../../widget/delete-key.ts";
import { plain } from "../helpers.ts";
import { clarisse, mountPage, plantain } from "./page.ts";

test("Delete on '+' removes the line; focus moves on", async () => {
  const widget = mountPage(clarisse);
  connectDeleteKey(widget.parts.lines);
  const user = userEvent.setup();
  screen.getByRole("button", { name: "One more Ndolè plantain" }).focus();
  await user.keyboard("{Delete}");
  expect(widget.basket()).toEqual([{ productId: plantain.id, quantity: 1 }]);
  const next = "Remove Régime de plantain";
  expect(screen.getByRole("button", { name: next })).toHaveFocus();
  expect(plain(screen.getByRole("status").textContent)).toBe(
    "Ndolè plantain removed, total 3 000 FCFA",
  );
});

test("other keys do nothing", async () => {
  const widget = mountPage(clarisse);
  connectDeleteKey(widget.parts.lines);
  screen.getByRole("button", { name: "One more Ndolè plantain" }).focus();
  await userEvent.keyboard("{Backspace}");
  expect(widget.basket()).toEqual(clarisse);
});
