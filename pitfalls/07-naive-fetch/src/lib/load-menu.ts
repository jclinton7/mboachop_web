import type { VendorMenu } from "./menu.ts";

// WRONG: trusts whatever comes back and parses it as JSON.
export async function loadMenu(
  url: string,
  fetchFn: typeof fetch = fetch,
): Promise<VendorMenu> {
  const response = await fetchFn(url);
  return (await response.json()) as VendorMenu;
}
