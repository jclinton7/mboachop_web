// Critical rendering path: what must arrive before the first paint?
export interface CriticalPath {
  resources: string[]; // the page itself, then every render-blocking file
  bytes: number; // their total size
  roundTrips: number; // network round trips before the first paint
}

// #region blocking
export function renderBlocking(doc: Document): string[] {
  const css = [...doc.querySelectorAll<HTMLLinkElement>(
    'link[rel="stylesheet"]',
  )].filter((link) => link.media !== "print");
  const js = [...doc.head.querySelectorAll<HTMLScriptElement>(
    "script[src]",
  )].filter((s) => !s.async && !s.defer && s.type !== "module");
  return [...css, ...js].map(
    (el) => el.getAttribute("href") ?? el.getAttribute("src") ?? "",
  );
}
// #endregion blocking

// #region path
export function criticalPath(
  page: string,
  html: string,
  sizeOf: (file: string) => number,
): CriticalPath {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const resources = [page, ...renderBlocking(doc)];
  const bytes = resources.reduce((sum, file) => sum + sizeOf(file), 0);
  // The HTML costs one trip; the blocking files it names load in parallel.
  const roundTrips = resources.length > 1 ? 2 : 1;
  return { resources, bytes, roundTrips };
}
// #endregion path
