/**
 * @module delete-key
 * @unit Unit 3 — DOM, Events and Accessibility (RIA 305)
 * @exercise Exercise 4 (ex04): Delete Removes a Line
 *
 * Demonstrates delegated `Delete` key handling on the basket lines list that
 * reuses the line's existing `[data-action="remove"]` button so Step 8's live
 * status announcement and Step 11's focus management run automatically.
 */

/**
 * Attaches a delegated `keydown` listener on `lines` so pressing `Delete`
 * on any control inside a basket `<li>` triggers that line's Remove button.
 *
 * Step 1: Ignore keys other than `"Delete"`.
 * Step 2: Walk up from `event.target` to the enclosing `<li>` via `.closest("li")`.
 * Step 3: Programmatically `.click()` `[data-action="remove"]` inside that `<li>`,
 *         preserving all existing click, announcement, and focus-repair logic.
 *
 * @param lines - The `<ul>` / container element holding basket line `<li>` items.
 */
export function connectDeleteKey(lines: HTMLElement): void {
  lines.addEventListener("keydown", (event) => {
    if (event.key !== "Delete") return;
    const li = (event.target as Element).closest("li");
    li?.querySelector<HTMLElement>('[data-action="remove"]')?.click();
  });
}
