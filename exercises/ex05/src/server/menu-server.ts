import { createServer, type Server } from "node:http";
import type { VendorMenu } from "../lib/menu.ts";
import { renderMenuPage } from "../menu/render-html.ts";

// SSR over HTTP: each GET /menu renders the page at request time.
export function menuServer(menu: VendorMenu): Server {
  return createServer((request, response) => {
    if (request.method === "GET" && request.url === "/menu") {
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(renderMenuPage(menu));
      return;
    }
    // The platform's error body: {"detail": ...}
    response.writeHead(404, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ detail: "Not Found" }));
  });
}
