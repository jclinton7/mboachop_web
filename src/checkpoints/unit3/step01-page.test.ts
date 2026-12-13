// @vitest-environment node
import type { ViteDevServer } from "vite";
import config from "../../../vite.config.ts";
import { startDevServer } from "../dev-server.ts";

let origin = "";
let server: ViteDevServer;
beforeAll(async () => ({ origin, server } = await startDevServer()));
afterAll(() => server.close());

test("the build has two pages: Unit 1's menu and the basket", () => {
  expect(config.build?.rolldownOptions?.input).toEqual({
    menu: "index.html",
    basket: "basket.html",
  });
});

test("the dev server serves basket.html, its script and its CSS", async () => {
  const page = await fetch(`${origin}/basket.html`);
  expect(page.status).toBe(200);
  const html = await page.text();
  expect(html).toContain("<title>Your basket | MboaChop</title>");
  expect(html).toContain('<html lang="en">');
  for (const path of ["/src/customer.ts", "/basket.css"]) {
    expect((await fetch(origin + path)).status, path).toBe(200);
  }
});
