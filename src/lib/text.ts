import type { VendorMenu } from "./menu.ts";

// "tourne-dos (eatery) at Marché de Mboppi, open 06:30–21:00"
export function tagline({ vendor, market }: VendorMenu): string {
  const hours = `${vendor.opensAt}–${vendor.closesAt}`;
  return `${vendor.kind} at ${market.name}, open ${hours}`;
}

// "600100001" -> "600 10 00 01"
export function formatPhone(phone: string): string {
  return phone.replace(/^(\d{3})(\d{2})(\d{2})(\d{2})$/, "$1 $2 $3 $4");
}
