import type { VendorMenu } from "./menu.ts";

// GET the menu. Ask for JSON and check that JSON came back: with the
// default Accept header, Vite answers an unknown path with index.html.
export async function loadMenu(
  url: string,
  fetchFn: typeof fetch = fetch,
): Promise<VendorMenu> {
  const response = await fetchFn(url, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`GET ${url} failed: ${response.status}`);
  }
  const type = response.headers.get("Content-Type") ?? "";
  if (!type.startsWith("application/json")) {
    throw new Error(`GET ${url} returned ${type}, not JSON`);
  }
  return (await response.json()) as VendorMenu;
}
