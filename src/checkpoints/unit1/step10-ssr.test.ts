import { screen } from "@testing-library/dom";
import { escapeHtml, renderMenuPage } from "../../menu/render-html.ts";
import { readMenu, readProjectFile, showPage } from "../helpers.ts";

test("the server renders, byte for byte, the page of Step 3", () => {
  expect(renderMenuPage(readMenu())).toBe(readProjectFile("public/menu.html"));
});

test("names are escaped: data never becomes markup", () => {
  expect(escapeHtml('Poulet <b>DG</b> & "frites"')).toBe(
    "Poulet &lt;b&gt;DG&lt;/b&gt; &amp; &quot;frites&quot;",
  );
});

test("a hostile name stays text in the browser", () => {
  const menu = readMenu();
  menu.items[0].name = "<img src=x onerror=alert(1)>";
  showPage(renderMenuPage(menu));
  expect(document.querySelector("img")).toBeNull();
  expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
});
