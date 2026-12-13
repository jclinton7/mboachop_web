// @vitest-environment node
import type { ViteDevServer } from "vite";
import { loadMenu } from "../../lib/load-menu.ts";
import { MENU_URL } from "../../lib/menu.ts";
import { startDevServer } from "../dev-server.ts";

let origin = "";
let server: ViteDevServer;
beforeAll(async () => ({ origin, server } = await startDevServer()));
afterAll(() => server.close());

test("Vite serves the menu as JSON over HTTP", async () => {
  const response = await fetch(origin + MENU_URL);
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toMatch(/^application\/json/);
});

test("loadMenu returns the four meals", async () => {
  const menu = await loadMenu(origin + MENU_URL);
  expect(menu.items.map((item) => item.name)).toEqual([
    "Ndolè plantain",
    "Eru et water-fufu",
    "Koki et plantain",
    "Beignets-haricot-bouillie",
  ]);
});

test("trap: a wrong path still answers 200, with index.html", async () => {
  const response = await fetch(`${origin}/data/chez-maman.json`);
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("text/html");
});

test("loadMenu refuses a wrong path instead of parsing HTML", async () => {
  await expect(loadMenu(`${origin}/data/chez-maman.json`)).rejects.toThrow(
    "failed: 404",
  );
});
