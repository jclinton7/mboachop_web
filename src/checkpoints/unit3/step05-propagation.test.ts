import { screen } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { traceClicks } from "../../lab/propagation.ts";
import { findParts, renderBasket } from "../../widget/basket-view.ts";
import { seedProducts } from "../unit2/seed.ts";
import { clarisse, loadPage } from "./page.ts";

beforeEach(() => {
  loadPage();
  renderBasket(findParts(document), clarisse, seedProducts());
});
const plus = () => screen.getAllByText("+")[0]; // the <span> in a button

test("a click on '+' goes down to the span, then back up", async () => {
  const log: string[] = [];
  traceClicks(document.querySelector("main")!, log);
  await userEvent.click(plus());
  console.log(log.join("\n"));
  expect(log[0]).toMatch(/^capture main/);
  expect(log.filter((l) => l.startsWith("target"))).toHaveLength(2);
  expect(log.at(-1)).toMatch(/^bubble  main/);
});

test("one listener on the list hears every button below it", async () => {
  const seen: string[] = [];
  const list = screen.getByRole("list", { name: "Basket" });
  list.addEventListener("click", (event) => {
    const target = event.target as Element;
    const button = target.closest("button");
    seen.push(`${target.localName} -> ${button?.dataset.action}`);
    expect(event.currentTarget).toBe(list); // where the listener sits
  });
  await userEvent.click(plus());
  await userEvent.click(screen.getByRole("button", { name: /^Remove Ndol/ }));
  expect(seen).toEqual(["span -> increase", "button -> remove"]);
});

test("stopPropagation below hides the click from the list", async () => {
  const list = screen.getByRole("list", { name: "Basket" });
  const heard = vi.fn();
  list.addEventListener("click", heard);
  plus().closest("li")!.addEventListener("click", (e) => e.stopPropagation());
  await userEvent.click(plus());
  expect(heard).not.toHaveBeenCalled();
});
