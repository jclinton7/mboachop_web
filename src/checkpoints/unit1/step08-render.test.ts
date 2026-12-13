import { screen, within } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { renderMenu } from "../../menu/render-dom.ts";
import { plain, readMenu } from "../helpers.ts";

const names = () =>
  within(screen.getByRole("list", { name: "Menu" }))
    .getAllByRole("listitem")
    .map((li) => li.querySelector("span")?.textContent);

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>';
  renderMenu(document.querySelector<HTMLElement>("#app")!, readMenu());
});

test("the client builds the landmarks, heading and list", () => {
  expect(screen.getByRole("banner")).toBeInTheDocument();
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "Chez Maman Suzanne",
  );
  const first = screen.getAllByRole("listitem")[0];
  expect(plain(first.textContent)).toBe("Ndolè plantain 1 500 FCFA");
});

test("keyboard: Tab, Enter on 'Spicy only' keeps the two spicy meals", async () => {
  const user = userEvent.setup();
  await user.tab();
  const button = screen.getByRole("button", { name: "Spicy only" });
  expect(button).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(names()).toEqual(["Ndolè plantain", "Eru et water-fufu"]);
  await user.keyboard(" "); // Space toggles it back
  expect(names()).toHaveLength(4);
});
