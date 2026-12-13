import { renderMenu } from "../../menu/render-dom.ts";
import { renderMenuPage } from "../../menu/render-html.ts";
import { readMenu, readProjectFile } from "../helpers.ts";

// What the browser receives in the FIRST response, before any script runs.
const firstResponse = {
  MPA: readProjectFile("public/menu.html"),
  SPA: readProjectFile("index.html"),
  SSR: renderMenuPage(readMenu()),
};
const parse = (html: string) =>
  new DOMParser().parseFromString(html, "text/html");

test("only the SPA needs JavaScript before the meals appear", () => {
  const rows = Object.entries(firstResponse).map(([name, html]) => {
    const doc = parse(html);
    const items = doc.querySelectorAll("li").length;
    const scripts = doc.querySelectorAll("script").length;
    return `${name}: ${items} meals in the HTML, ${scripts} script(s)`;
  });
  console.log(rows.join("\n"));
  expect(rows).toEqual([
    "MPA: 4 meals in the HTML, 0 script(s)",
    "SPA: 0 meals in the HTML, 1 script(s)",
    "SSR: 4 meals in the HTML, 0 script(s)",
  ]);
});

test("after its script runs, the SPA shows the same four meals", () => {
  document.body.innerHTML = parse(firstResponse.SPA).body.innerHTML;
  renderMenu(document.querySelector<HTMLElement>("#app")!, readMenu());
  const spa = [...document.querySelectorAll("li span")];
  const mpa = [...parse(firstResponse.MPA).querySelectorAll("li span")];
  expect(spa.map((s) => s.textContent)).toEqual(mpa.map((s) => s.textContent));
});
