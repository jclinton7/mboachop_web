import { screen } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { $ } from "../../widget/dom.ts";
import { mountPage, ndole } from "./page.ts";
import { tabWalk } from "./walk.ts";

test("walk the page with Tab: every stop has a role and a name", async () => {
  mountPage([{ productId: ndole.id, quantity: 2 }]);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Produce" }));
  (document.activeElement as HTMLElement).blur();
  const stops = await tabWalk(user);
  const lines = stops.map((s, i) => `Tab ${String(i + 1).padStart(2)}: ${s}`);
  console.log(lines.join("\n"));
  expect(stops).toHaveLength(16);
  expect(stops).not.toContain('button "Add Bar frais"'); // disabled
  expect(stops.slice(-3)).toEqual([
    'button "One fewer Ndolè plantain"',
    'button "One more Ndolè plantain"',
    'button "Remove Ndolè plantain"',
  ]);
});

test("Space and Enter press a real button: no key code needed", async () => {
  const widget = mountPage([{ productId: ndole.id, quantity: 2 }]);
  const user = userEvent.setup();
  screen.getByRole("button", { name: "One more Ndolè plantain" }).focus();
  await user.keyboard(" ");
  expect($(document, "#lines .quantity")).toHaveTextContent("3");
  screen.getByRole("button", { name: "Remove Ndolè plantain" }).focus();
  await user.keyboard("{Enter}");
  expect(widget.basket()).toEqual([]);
});
