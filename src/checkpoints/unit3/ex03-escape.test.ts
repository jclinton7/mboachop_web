import { screen } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { connectEscape } from "../../widget/escape.ts";
import { mountPage } from "./page.ts";

const box = () =>
  screen.getByRole("spinbutton", { name: "Quantity of Ndolè plantain" });

test("type 7, press Escape: the box says 1 and keeps the focus", async () => {
  const { parts } = mountPage();
  connectEscape(parts.catalogue);
  const user = userEvent.setup();
  await user.type(box(), "{Backspace}7");
  await user.keyboard("{Escape}");
  expect(box()).toHaveValue(1);
  expect(box()).toHaveFocus();
});

test("Escape on a button changes nothing", async () => {
  const { parts } = mountPage();
  connectEscape(parts.catalogue);
  const user = userEvent.setup();
  await user.type(box(), "{Backspace}7");
  screen.getByRole("button", { name: "Add Ndolè plantain" }).focus();
  await user.keyboard("{Escape}");
  expect(box()).toHaveValue(7);
});
