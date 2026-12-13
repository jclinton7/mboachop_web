import { screen } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { message } from "../../widget/messages.ts";
import { plain } from "../helpers.ts";
import { mountPage } from "./page.ts";

test("the status line says what the add did, total included", async () => {
  mountPage();
  const status = screen.getByRole("status"); // aria-live="polite" implied
  await userEvent.type(
    screen.getByRole("spinbutton", { name: "Quantity of Ndolè plantain" }),
    "{Backspace}2{Enter}",
  );
  expect(screen.getByRole("status")).toBe(status); // same node as at load
  expect(plain(status.textContent)).toBe(
    "2 Ndolè plantain added, total 3 500 FCFA",
  );
});

test("what a screen reader hears during Clarisse's session", async () => {
  mountPage();
  const heard: string[] = [];
  const status = screen.getByRole("status");
  new MutationObserver(() => heard.push(plain(status.textContent))).observe(
    status,
    { childList: true, characterData: true, subtree: true },
  );
  const user = userEvent.setup();
  const click = (name: string) =>
    user.click(screen.getByRole("button", { name }));
  const box = (product: string) =>
    screen.getByRole("spinbutton", { name: `Quantity of ${product}` });
  await user.type(box("Ndolè plantain"), "{Backspace}2{Enter}");
  await click("Add Régime de plantain");
  await click("One more Ndolè plantain");
  await click("Remove Régime de plantain");
  await user.type(box("Tomates"), "{Backspace}0{Enter}"); // refused
  await click("Remove Ndolè plantain");
  await new Promise((resolve) => setTimeout(resolve)); // observer runs
  console.log(heard.map((text) => `status: ${text}`).join("\n"));
  expect(heard).toHaveLength(6);
});

test("a refusal names the product and the rule", () => {
  expect(
    message({ kind: "refused", name: "Piment", error: "TOO_MANY_LINES" }),
  ).toBe("Piment: cannot be added, 50 different products at most");
});
