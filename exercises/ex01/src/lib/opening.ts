import type { Vendor } from "./menu.ts";

// "HH:MM" strings with two-digit hours sort like the times they name,
// so plain string comparison is enough. Closing time is exclusive.
export function isOpenAt(
  vendor: Pick<Vendor, "opensAt" | "closesAt">,
  time: string,
): boolean {
  return vendor.opensAt <= time && time < vendor.closesAt;
}
