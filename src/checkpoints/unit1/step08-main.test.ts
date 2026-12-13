import { screen } from "@testing-library/dom";
import { readMenu } from "../helpers.ts";

const json = (body: unknown) =>
  new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/json" },
  });

beforeEach(() => {
  vi.resetModules(); // import main.ts afresh in each test
  document.body.innerHTML = '<div id="app"><p>Loading the menu…</p></div>';
});
afterEach(() => vi.unstubAllGlobals());

test("main.ts fetches the JSON, then renders the menu", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => json(readMenu())));
  await import("../../main.ts");
  const h1 = await screen.findByRole("heading", { level: 1 });
  expect(h1).toHaveTextContent("Chez Maman Suzanne");
  expect(fetch).toHaveBeenCalledWith("/data/chez-maman-suzanne.json", {
    headers: { Accept: "application/json" },
  });
});

test("a failed fetch leaves a readable message, not a blank page", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 503 })));
  await import("../../main.ts");
  const message = await screen.findByText(/did not load/);
  expect(message).toHaveTextContent("chez-maman-suzanne.json failed: 503");
});
