// Two small helpers for the page: a query that fails loudly, and a
// typed copy of a <template>.

// #region query
// querySelector returns null when nothing matches; the page is ours, so a
// missing element is a bug: say which one, at once.
export function $<T extends Element = HTMLElement>(
  root: ParentNode,
  selector: string,
): T {
  const found = root.querySelector<T>(selector);
  if (found === null) throw new Error(`missing element: ${selector}`);
  return found;
}
// #endregion query

// #region clone
// A <template>'s content is inert: not shown, not in the tree. importNode
// makes a live copy; we return its first element (an <li> here).
export function cloneTemplate<T extends Element = HTMLElement>(
  id: string,
): T {
  const template = $<HTMLTemplateElement>(document, `template#${id}`);
  const copy = document.importNode(template.content, true);
  return $<T>(copy, "*"); // the first element of the copy
}
// #endregion clone
