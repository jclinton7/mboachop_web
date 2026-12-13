// The "Show" filter: a toolbar with ONE tab stop (roving tabindex).
// Tab enters and leaves it; the arrow keys, Home and End move inside it.

// #region filter
export type Filter = "all" | "Meal" | "Produce";
const isFilter = (value: unknown): value is Filter =>
  value === "all" || value === "Meal" || value === "Produce";

export function applyFilter(catalogue: HTMLElement, filter: Filter): void {
  for (const li of catalogue.querySelectorAll<HTMLElement>("li")) {
    li.hidden = filter !== "all" && li.dataset.type !== filter;
  }
}
// #endregion filter

// #region roving
export function initToolbar(
  toolbar: HTMLElement,
  onChange: (filter: Filter) => void,
): void {
  const buttons = [...toolbar.querySelectorAll("button")];
  const moveTo = (index: number) => {
    buttons.forEach((b, i) => (b.tabIndex = i === index ? 0 : -1));
    buttons[index].focus();
  };
  buttons.forEach((b) => {
    b.tabIndex = b.getAttribute("aria-pressed") === "true" ? 0 : -1;
  });

  toolbar.addEventListener("click", (event) => {
    const button = (event.target as Element).closest("button");
    const filter = button?.dataset.filter;
    if (!button || !isFilter(filter)) return;
    for (const b of buttons) b.setAttribute("aria-pressed", `${b === button}`);
    moveTo(buttons.indexOf(button));
    onChange(filter);
  });

  toolbar.addEventListener("keydown", (event) => {
    const i = buttons.indexOf(event.target as HTMLButtonElement);
    const next = new Map([
      ["ArrowRight", i + 1],
      ["ArrowLeft", i - 1],
      ["Home", 0],
      ["End", buttons.length - 1],
    ]).get(event.key);
    if (i < 0 || next === undefined) return; // any other key: not ours
    event.preventDefault(); // Home and End would scroll the page
    moveTo((next + buttons.length) % buttons.length); // wrap around
  });
}
// #endregion roving
