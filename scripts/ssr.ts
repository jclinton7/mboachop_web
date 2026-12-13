// Server-side rendering in miniature: data in, a finished HTML page out.
// Run with: npm run ssr   (Node runs this TypeScript file directly)
import { readFileSync } from "node:fs";
import type { VendorMenu } from "../src/lib/menu.ts";
import { renderMenuPage } from "../src/menu/render-html.ts";

const file = new URL("../public/data/chez-maman-suzanne.json", import.meta.url);
const menu = JSON.parse(readFileSync(file, "utf8")) as VendorMenu;
process.stdout.write(renderMenuPage(menu));
