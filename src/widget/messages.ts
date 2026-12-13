// The status line. A role="status" element is a polite live region:
// screen readers read its new text at the next pause, without moving focus.
import type { BasketError } from "../basket/basket.ts";
import { formatFcfa } from "../lib/money.ts";
import type { BasketChange } from "./change.ts";

// #region messages
const PROBLEMS: Record<BasketError, string> = {
  UNAVAILABLE: "is sold out",
  QUANTITY_OUT_OF_RANGE: "quantity must be a whole number from 1 to 100",
  TOO_MANY_LINES: "cannot be added, 50 different products at most",
  NOT_IN_BASKET: "is not in the basket",
};

export function message(change: BasketChange): string {
  switch (change.kind) {
    case "added":
      return `${change.quantity} ${change.name} added, ${total(change)}`;
    case "changed":
      return `${change.name} now ${change.quantity}, ${total(change)}`;
    case "removed":
      return `${change.name} removed, ${total(change)}`;
    case "refused":
      return `${change.name}: ${PROBLEMS[change.error]}`;
  }
}

const total = ({ total }: { total: number }) =>
  total === 0 ? "basket empty" : `total ${formatFcfa(total)}`;
// #endregion messages

// #region connect
// The region is in the page from the start; only its text changes.
export function connectStatus(root: HTMLElement, status: HTMLElement): void {
  root.addEventListener("basketchange", (event) => {
    status.textContent = message(event.detail);
  });
}
// #endregion connect
