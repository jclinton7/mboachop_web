import { screen, within } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { mountPage } from "./page.ts";

const filterButtons = () =>
  within(screen.getByRole("toolbar", { name: "Show" })).getAllByRole("button");
const tabIndexes = () => filterButtons().map((b) => b.tabIndex);
const shown = () =>
  within(screen.getByRole("region", { name: "Products" })).getAllByRole(
    "listitem",
  );

test("the toolbar is ONE tab stop: the pressed button", async () => {
  mountPage();
  expect(tabIndexes()).toEqual([0, -1, -1]);
  const user = userEvent.setup();
  await user.tab(); // Menu of the day
  await user.tab(); // Basket
  await user.tab();
  expect(screen.getByRole("button", { name: "All" })).toHaveFocus();
  await user.tab(); // leaves the toolbar at once
  expect(
    screen.getByRole("spinbutton", { name: "Quantity of Ndolè plantain" }),
  ).toHaveFocus();
});

test("arrows move the focus and the tab stop; Enter filters", async () => {
  mountPage();
  const user = userEvent.setup();
  screen.getByRole("button", { name: "All" }).focus();
  await user.keyboard("{ArrowRight}");
  const meals = screen.getByRole("button", { name: "Meals" });
  expect(meals).toHaveFocus();
  expect(tabIndexes()).toEqual([-1, 0, -1]);
  await user.keyboard("{Enter}");
  expect(meals).toHaveAttribute("aria-pressed", "true");
  expect(shown()).toHaveLength(6); // the six meals
});

test("Home, End and wrapping around", async () => {
  mountPage();
  const user = userEvent.setup();
  screen.getByRole("button", { name: "All" }).focus();
  await user.keyboard("{ArrowLeft}"); // wraps to the last
  expect(screen.getByRole("button", { name: "Produce" })).toHaveFocus();
  await user.keyboard("{Home}");
  expect(screen.getByRole("button", { name: "All" })).toHaveFocus();
  await user.keyboard("{End} "); // Space presses Produce
  expect(shown()).toHaveLength(6); // six produce, Bar frais included
});
