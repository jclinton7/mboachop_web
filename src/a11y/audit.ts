// A small automated accessibility checker: six rules a machine can decide.
// It finds MISSING names, not bad ones: a person still reads the page.
import { queryAllByRole } from "@testing-library/dom";

export interface Finding {
  rule: string;
  message: string;
}

// #region rules
const CONTROLS = ["button", "link", "textbox", "spinbutton", "checkbox"];

export function audit(doc: Document): Finding[] {
  const found: Finding[] = [];
  const add = (rule: string, message: string) => found.push({ rule, message });

  if (!doc.documentElement.lang) add("lang", "<html> has no lang");
  const mains = queryAllByRole(doc.body, "main").length;
  if (mains !== 1) add("landmark", `${mains} main landmarks, expected 1`);

  let previous = 0; // h1 after nothing, h2 after h1: never skip a level
  for (const h of queryAllByRole(doc.body, "heading")) {
    const level = Number(h.getAttribute("aria-level") ?? h.localName[1]);
    if (level > previous + 1) add("heading", `h${level} follows h${previous}`);
    previous = level;
  }

  for (const role of CONTROLS) {
    // name: "" matches the controls whose accessible name is empty
    for (const el of queryAllByRole(doc.body, role, { name: "" })) {
      add("name", `a ${role} <${el.localName}> has no accessible name`);
    }
  }
  for (const el of doc.querySelectorAll("[tabindex]")) {
    if (Number(el.getAttribute("tabindex")) > 0) {
      add("tabindex", `<${el.localName}> has a positive tabindex`);
    }
  }

  const ids = [...doc.querySelectorAll("[id]")].map((el) => el.id);
  for (const id of new Set(ids)) {
    const n = ids.filter((x) => x === id).length;
    if (n > 1) add("duplicate-id", `id "${id}" is used ${n} times`);
  }
  return found;
}
// #endregion rules
