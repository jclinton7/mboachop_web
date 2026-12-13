import { screen, within } from "@testing-library/dom";
import { formatFcfa } from "../../lib/money.ts";
import { plain, readMenu, readProjectFile, showPage } from "../helpers.ts";

const menu = readMenu();
beforeEach(() => showPage(readProjectFile("public/menu.html")));

test("banner, main and contentinfo landmarks; one h1", () => {
  expect(screen.getByRole("banner")).toBeInTheDocument();
  expect(screen.getByRole("main")).toBeInTheDocument();
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  const h1 = screen.getByRole("heading", { level: 1 });
  expect(h1).toHaveTextContent("Chez Maman Suzanne");
});

test("the Menu list shows every meal of the seed", () => {
  const list = screen.getByRole("list", { name: "Menu" });
  const rows = within(list).getAllByRole("listitem");
  expect(rows.map((li) => plain(li.textContent))).toEqual(
    menu.items.map((i) => plain(`${i.name} ${formatFcfa(i.priceFcfa)}`)),
  );
});

test("the page works without JavaScript", () => {
  expect(document.querySelectorAll("script")).toHaveLength(0);
});
