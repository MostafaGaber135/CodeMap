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

/** Still readable where the map is drawn at its smallest, with about 0.8 px to a unit. */
export const BADGE_TEXT = 15;

/** Exact: every letter of the code font is 0.6 em wide. */
export function badgeWidth(name: string): number {
  return name.length * BADGE_TEXT * 0.6 + 22;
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

/**
 * Splits a title into lines: one that fits `comfortable`, else two, and three only where two
 * would still be wider than `max`. Words stay whole.
 */
export function wrapTitle(title: string, sizes: TextSizes, comfortable: number, max = comfortable): string[] {
  if (textWidth(title, sizes.title) <= comfortable) return [title];
  // Not after "الـ": the article stays on the line of the English term it belongs to.
  const words = title.split(/(?<!ـ) /);
  const two = bestSplit(words, 2, sizes);
  return widestTitle(two, sizes) <= max ? two : bestSplit(words, 3, sizes);
}

/** The split into at most `count` lines whose widest line is the narrowest. */
function bestSplit(words: string[], count: number, sizes: TextSizes): string[] {
  let best = [words.join(" ")];
  if (count === 1) return best;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), ...bestSplit(words.slice(i), count - 1, sizes)];
    if (widestTitle(lines, sizes) < widestTitle(best, sizes)) best = lines;
  }
  return best;
}

/** `pad` is the free space to keep between the two. */
export function boxesOverlap(a: Box, b: Box, pad = 0): boolean {
  return a[0] < b[2] + pad && b[0] < a[2] + pad && a[1] < b[3] + pad && b[1] < a[3] + pad;
}
