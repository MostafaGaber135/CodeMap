import type { Box, TextSizes } from "./types";

// Text and box measurements without a DOM, so the layout can be computed and tested anywhere.

/** A generous estimate of text width in SVG units. Wider than reality is safe; narrower is not. */
function textWidth(text: string, size: number): number {
  let w = 0;
  for (const ch of text) {
    if (ch === " " || ch === "\u00a0") w += 0.3;
    else if (/[A-Z]/.test(ch)) w += 0.66;
    else if (/[a-z0-9]/.test(ch)) w += 0.56;
    else if (/[؀-ۿ]/.test(ch)) w += 0.52;
    else w += 0.45;
  }
  return w * size;
}

export function badgeWidth(name: string): number {
  return name.length * 8.6 + 24;
}

/** The width of the widest title. */
export function widestTitle(titles: string[], sizes: TextSizes): number {
  return Math.max(...titles.map((title) => textWidth(title, sizes.title)));
}

/** The width of a whole label: its title lines and the progress text below them. */
export function labelWidth(titleLines: string[], subSample: string, sizes: TextSizes): number {
  return Math.max(widestTitle(titleLines, sizes), textWidth(subSample, sizes.sub));
}

export function titleLineHeight(sizes: TextSizes): number {
  return Math.round(sizes.title * 1.3);
}

/** Splits a title into at most two lines that fit `max`. A single word longer than max stays whole. */
export function wrapTitle(title: string, sizes: TextSizes, max: number): string[] {
  if (textWidth(title, sizes.title) <= max) return [title];
  const words = title.split(" ");
  let best: string[] = [title];
  let bestWidth = Infinity;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const widest = widestTitle(lines, sizes);
    if (widest < bestWidth) {
      best = lines;
      bestWidth = widest;
    }
  }
  return best;
}

/** `pad` is the free space to keep between the two. */
export function boxesOverlap(a: Box, b: Box, pad = 0): boolean {
  return a[0] < b[2] + pad && b[0] < a[2] + pad && a[1] < b[3] + pad && b[1] < a[3] + pad;
}
