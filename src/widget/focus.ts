// Where the focus goes when the line that held it disappears.

// #region focus
// The next line's Remove button, else the previous line's, else the
// basket heading (tabindex="-1": focusable by code, not by Tab).
export function focusAfterRemoval(
  lines: HTMLElement,
  index: number,
  heading: HTMLElement,
): void {
  const rows = lines.querySelectorAll("li");
  const row = rows[index] ?? rows[index - 1];
  const target = row?.querySelector<HTMLElement>('[data-action="remove"]');
  (target ?? heading).focus();
}

export function connectFocus(
  root: HTMLElement,
  lines: HTMLElement,
  heading: HTMLElement,
): void {
  root.addEventListener("basketchange", ({ detail }) => {
    if (detail.kind === "removed") {
      focusAfterRemoval(lines, detail.index, heading);
    }
  });
}
// #endregion focus
