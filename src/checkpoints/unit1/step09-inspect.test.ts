// @vitest-environment node
import type { ViteDevServer } from "vite";
import { MENU_URL } from "../../lib/menu.ts";
import {
  formatExchange,
  recordingFetch,
  type Exchange,
} from "../../lib/request-log.ts";
import { startDevServer } from "../dev-server.ts";

let origin = "";
let server: ViteDevServer;
beforeAll(async () => ({ origin, server } = await startDevServer()));
afterAll(() => server.close());

test("the SPA in three requests, as in the Network tab", async () => {
  const log: Exchange[] = [];
  const get = recordingFetch(log);
  for (const path of ["/", "/src/main.ts", MENU_URL]) await get(origin + path);
  console.log(log.map(formatExchange).join("\n"));
  expect(log.map((e) => [e.path, e.status, e.type])).toEqual([
    ["/", 200, "text/html"],
    ["/src/main.ts", 200, "text/javascript"],
    [MENU_URL, 200, "application/json"],
  ]);
});

test("the JSON carries an ETag and Cache-Control: no-cache", async () => {
  const response = await fetch(origin + MENU_URL);
  expect(response.headers.get("etag")).toMatch(/^W\/"/);
  expect(response.headers.get("cache-control")).toBe("no-cache");
});
