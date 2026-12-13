// Contrast between two colours, computed the way WCAG defines it.

// #region contrast
// "#8a3b00" -> [138, 59, 0]
export function parseHex(hex: string): number[] {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) throw new Error(`not a #rrggbb colour: ${hex}`);
  return [m[1], m[2], m[3]].map((h) => parseInt(h, 16));
}

// relative luminance: 0 for black, 1 for white; green counts most
export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// from 1 (same colour) to 21 (black on white)
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
// #endregion contrast

// #region tokens
// the custom properties of a stylesheet: "--ink: #1b1b1b;" -> ink
export function cssTokens(css: string): Map<string, string> {
  const pairs = css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi);
  return new Map([...pairs].map((m) => [m[1], m[2]] as const));
}
// #endregion tokens
