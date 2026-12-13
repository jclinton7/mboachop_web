// What the widget tells the rest of the page after each action: a
// "basketchange" CustomEvent dispatched on the widget's root element.
import type { BasketError } from "../basket/basket.ts";

// #region change
export type BasketChange =
  | { kind: "added" | "changed"; name: string; quantity: number; total: number }
  | { kind: "removed"; name: string; index: number; total: number }
  | { kind: "refused"; name: string; error: BasketError };

// teach TypeScript the new event name, so listeners get a typed detail
declare global {
  interface HTMLElementEventMap {
    basketchange: CustomEvent<BasketChange>;
  }
}
// #endregion change
