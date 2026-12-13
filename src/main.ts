import { loadMenu } from "./lib/load-menu.ts";
import { MENU_URL } from "./lib/menu.ts";
import { renderMenu } from "./menu/render-dom.ts";

const root = document.querySelector<HTMLElement>("#app");
if (root) {
  loadMenu(MENU_URL)
    .then((menu) => renderMenu(root, menu))
    .catch((error: Error) => {
      root.textContent = `Sorry, the menu did not load (${error.message}).`;
    });
}

// Print the browser's paint timings in the console (DevTools).
if ("PerformanceObserver" in window) {
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      console.log(`${entry.name}: ${Math.round(entry.startTime)} ms`);
    }
  }).observe({ type: "paint", buffered: true });
}
