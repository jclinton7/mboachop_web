// A keyboard walk-through in a test: press Tab until the focus comes
// back to <body>, and write down the role and name of each stop.
import { getRoles, queryAllByRole } from "@testing-library/dom";
import type { UserEvent } from "@testing-library/user-event";

// #region walk
// The role and accessible name Testing Library computes for one element.
export function describe(el: Element): string {
  const roles = getRoles(document.body);
  const role = Object.keys(roles).find((r) => roles[r].includes(el as never));
  if (role === undefined) return `<${el.localName}> with no role`;
  let name = ""; // the name matcher sees each candidate's computed name
  queryAllByRole(document.body, role, {
    name: (computed, node) => {
      if (node === el) name = computed;
      return node === el;
    },
  });
  return `${role} "${name}"`;
}

export async function tabWalk(user: UserEvent): Promise<string[]> {
  const stops: string[] = [];
  for (;;) {
    await user.tab();
    if (document.activeElement === document.body) return stops;
    stops.push(describe(document.activeElement!));
  }
}
// #endregion walk
