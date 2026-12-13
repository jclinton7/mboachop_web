/**
 * @module escape
 * @unit Unit 3 — DOM, Events and Accessibility (RIA 305)
 * @exercise Exercise 3 (ex03): Escape Resets a Quantity
 *
 * Demonstrates delegated keyboard handling (`keydown` on the catalogue
 * container) and `instanceof HTMLInputElement` type narrowing: pressing `Escape`
 * inside a quantity `<input>` resets its value to `"1"` and selects the text.
 */

/**
 * Attaches a delegated `keydown` listener on `catalogue` to reset quantity inputs on `Escape`.
 *
 * Step 1: Listen on the parent `catalogue` element (event delegation).
 * Step 2: Guard on `event.key === "Escape"` and narrow `event.target` with
 *         `instanceof HTMLInputElement`.
 * Step 3: Reset `box.value = "1"` and call `box.select()` so the user can
 *         immediately type a replacement quantity.
 *
 * @param catalogue - Parent container holding product cards and quantity inputs.
 */
export function connectEscape(catalogue: HTMLElement): void {
  catalogue.addEventListener("keydown", (event) => {
    const box = event.target;
    if (event.key !== "Escape" || !(box instanceof HTMLInputElement)) return;
    box.value = "1";
    box.select(); // Highlight "1" so typing replaces it immediately.
  });
}
