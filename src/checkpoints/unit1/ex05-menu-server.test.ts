// @vitest-environment node
import type { AddressInfo } from "node:net";
import { menuServer } from "../../server/menu-server.ts";
import { readMenu } from "../helpers.ts";

const server = menuServer(readMenu());
let origin = "";
beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve));
  origin = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => server.close());

test("GET /menu answers a finished HTML page", async () => {
  const response = await fetch(`${origin}/menu`);
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("text/html; charset=utf-8");
  expect(await response.text()).toContain("<h1>Chez Maman Suzanne</h1>");
});

test("any other path: 404 with the platform's error body", async () => {
  const response = await fetch(`${origin}/menu/old`);
  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({ detail: "Not Found" });
});
