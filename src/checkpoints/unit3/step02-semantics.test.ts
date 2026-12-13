import { screen, within } from "@testing-library/dom";
import { loadPage } from "./page.ts";

beforeEach(loadPage);

test("four landmarks: banner, navigation, main, contentinfo", () => {
  expect(screen.getByRole("banner")).toBeInTheDocument();
  expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
  expect(screen.getByRole("main")).toBeInTheDocument();
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
});

test("one h1, then two regions named by their h2", () => {
  const h1 = screen.getByRole("heading", { level: 1 });
  expect(h1).toHaveTextContent("Order from the market");
  for (const name of ["Products", "Basket"]) {
    const region = screen.getByRole("region", { name });
    expect(within(region).getByRole("heading", { level: 2 })).toBeVisible();
  }
});

test("the navigation marks the current page", () => {
  const link = screen.getByRole("link", { name: "Basket" });
  expect(link).toHaveAttribute("aria-current", "page");
});

test("a named toolbar, a named list and a status region exist", () => {
  expect(screen.getByRole("toolbar", { name: "Show" })).toBeInTheDocument();
  expect(screen.getByRole("list", { name: "Basket" })).toBeEmptyDOMElement();
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

test("the templates are inert: nothing of them is in the page", () => {
  expect(document.querySelectorAll("template")).toHaveLength(2);
  expect(screen.queryByRole("button", { name: /^Add/ })).toBeNull();
  const line = document.querySelector<HTMLTemplateElement>("#line-template");
  expect(line?.content.querySelectorAll("button")).toHaveLength(3);
});
