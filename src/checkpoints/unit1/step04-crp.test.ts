import { criticalPath, renderBlocking } from "../../lib/crp.ts";
import { readProjectFile, sizeOf } from "../helpers.ts";

// "/menu.css" is served from public/; "/index.html" from the project root.
const file = (url: string) =>
  url === "/index.html" ? "index.html" : `public${url}`;
const measure = (url: string) =>
  criticalPath(url, readProjectFile(file(url)), (f) => sizeOf(file(f)));
const head = (tags: string) =>
  new DOMParser().parseFromString(`<head>${tags}</head>`, "text/html");

test("menu.html needs itself and one stylesheet: two round trips", () => {
  const path = measure("/menu.html");
  expect(path.resources).toEqual(["/menu.html", "/menu.css"]);
  expect(path.bytes).toBe(sizeOf("public/menu.html") + sizeOf("public/menu.css"));
  expect(path.roundTrips).toBe(2);
});

test("a module script does not block the first paint", () => {
  expect(measure("/index.html").resources).toEqual(["/index.html", "/menu.css"]);
});

test("classic scripts in <head> block; defer, module and print CSS do not", () => {
  expect(renderBlocking(head('<script src="/a.js"></script>'))).toEqual(["/a.js"]);
  expect(renderBlocking(head('<script defer src="/a.js"></script>'))).toEqual([]);
  expect(renderBlocking(head('<script type="module" src="/a.js"></script>')))
    .toEqual([]);
  expect(renderBlocking(head('<link rel="stylesheet" href="/p.css" media="print">')))
    .toEqual([]);
});

test("report", () => {
  for (const url of ["/menu.html", "/index.html"]) {
    const { resources, bytes, roundTrips } = measure(url);
    console.log(`${url.padEnd(12)} files=${resources.length} ` +
      `bytes=${bytes} roundTrips=${roundTrips}`);
  }
});
