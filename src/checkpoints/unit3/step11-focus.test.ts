import { screen } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { mountPage, ndole, plantain, tomates } from "./page.ts";

const three = [ndole, plantain, tomates].map((p) => ({
  productId: p.id,
  quantity: 1,
}));
const remove = (name: string) =>
  screen.getByRole("button", { name: `Remove ${name}` });

test("after a removal the focus goes to the NEXT line", async () => {
  mountPage(three);
  const user = userEvent.setup();
  remove("Régime de plantain").focus();
  await user.keyboard("{Enter}");
  expect(remove("Tomates")).toHaveFocus();
});

test("no next line: the focus goes to the previous one", async () => {
  mountPage(three);
  const user = userEvent.setup();
  remove("Tomates").focus();
  await user.keyboard("{Enter}");
  expect(remove("Régime de plantain")).toHaveFocus();
});

test("last line gone: the focus goes to the Basket heading", async () => {
  mountPage(three.slice(0, 1));
  const user = userEvent.setup();
  await user.click(remove("Ndolè plantain"));
  const heading = screen.getByRole("heading", { name: "Basket" });
  expect(heading).toHaveFocus();
  await user.tab({ shift: true }); // Shift+Tab: back to the products
  expect(screen.getByRole("button", { name: /bœuf$/ })).toHaveFocus();
});
