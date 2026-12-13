// Small helpers shared by the checkpoint tests (not part of the app).
import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import type { VendorMenu } from "../lib/menu.ts";

const root = resolve(fileURLToPath(import.meta.url), "../../..");

export function readProjectFile(path: string): string {
  return readFileSync(resolve(root, path), "utf8");
}

export function sizeOf(path: string): number {
  return statSync(resolve(root, path)).size;
}

export function readMenu(): VendorMenu {
  const json = readProjectFile("public/data/chez-maman-suzanne.json");
  return JSON.parse(json) as VendorMenu;
}

// Load an HTML page into jsdom's document (screen stays bound to body).
export function showPage(html: string): void {
  const page = new DOMParser().parseFromString(html, "text/html");
  document.documentElement.lang = page.documentElement.lang;
  document.head.innerHTML = page.head.innerHTML;
  document.body.innerHTML = page.body.innerHTML;
}

// Fold U+202F and U+00A0 to plain spaces, as Testing Library does.
export function plain(text: string | null): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}
