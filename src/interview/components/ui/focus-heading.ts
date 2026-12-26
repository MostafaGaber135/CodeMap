/**
 * Moves focus to the heading of a part that has just replaced another one, and shows its start.
 * Safari does not scroll there by itself when the page gets shorter at the same moment.
 */
export function focusHeading(heading: HTMLElement | null) {
  if (!heading) return;
  heading.focus();
  const coveredTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  if (heading.getBoundingClientRect().top < coveredTop) heading.scrollIntoView();
}
