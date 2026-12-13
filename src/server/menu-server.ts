/**
 * @module menu-server
 * @unit Unit 1 — The Web Platform and RIA Architecture (RIA 305)
 * @exercise Exercise 5 (ex05): Minimal HTTP SSR Server
 *
 * Demonstrates Server-Side Rendering (SSR) over `node:http` by rendering the
 * vendor menu HTML at request time for `GET /menu` and returning the platform's
 * structured JSON `404` error (`{"detail": "Not Found"}`) for all other routes.
 */
import { createServer, type Server } from "node:http";
import type { VendorMenu } from "../lib/menu.ts";
import { renderMenuPage } from "../menu/render-html.ts";

/**
 * Creates a minimal HTTP server that serves a server-rendered menu page.
 *
 * Step 1: Match `GET /menu` and respond with `200 OK`, UTF-8 HTML headers,
 *         and the output of `renderMenuPage(menu)`.
 * Step 2: For any other method or URL, respond with `404 Not Found` and the
 *         MboaChop platform error contract `{ "detail": "Not Found" }`.
 *
 * @param menu - Vendor menu data to render on each `GET /menu` request.
 * @returns A Node `http.Server` instance (not yet listening).
 */
export function menuServer(menu: VendorMenu): Server {
  return createServer((request, response) => {
    // Route 1: Server-side rendered HTML menu page.
    if (request.method === "GET" && request.url === "/menu") {
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(renderMenuPage(menu));
      return;
    }

    // Route 2: Fallback 404 following the platform JSON error contract.
    response.writeHead(404, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ detail: "Not Found" }));
  });
}
