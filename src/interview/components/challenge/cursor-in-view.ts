import { EditorView, ViewPlugin } from "@codemirror/view";

/** More than a browser's own bars, which come and go while scrolling, and less than any keyboard. */
const KEYBOARD_PX = 120;
/** A keyboard slides in, so the window may lose its height in several steps, and the bar follows a moment later. */
const SETTLED_MS = 100;
/** What to show below the cursor when the keyboard has opened, if there is room. */
const LINES_AFTER = 3;

type Bar = () => HTMLElement | null;

/** Keeps the cursor above a bar that may lie over the code, also when a phone's keyboard opens. */
export function cursorInView(bar: Bar) {
  return [EditorView.coveredMargins.of((view) => coveredEnd(view, bar)), inMovedPart(bar), revealAfterKeyboard(bar)];
}

function coveredEnd(view: EditorView, bar: Bar) {
  const { bottom } = freePart(bar);
  return bottom < view.dom.getBoundingClientRect().bottom ? { elt: view.dom, bottom } : null;
}

/** What can be seen of the window: above a phone's keyboard, and above the bar. */
function freePart(bar: Bar) {
  const visible = window.visualViewport;
  const top = visible?.offsetTop ?? 0;
  const bottom = top + (visible?.height ?? window.innerHeight);
  const place = bar()?.getBoundingClientRect();
  // While the editor starts low in the window, the bar has no room at the end yet. After the scroll it has.
  return { top, bottom: place ? Math.min(place.top, bottom - place.height) : bottom };
}

function lineAt(view: EditorView, position: number) {
  const { node } = view.domAtPos(position);
  return (node instanceof Element ? node : node.parentElement)?.closest(".cm-line")?.getBoundingClientRect();
}

/** How far the page has to be scrolled to show the line in this part of the window. */
function pageTopFor(line: DOMRect, part: { top: number; bottom: number }) {
  if (line.top < part.top) return window.scrollY + line.top - part.top;
  return window.scrollY + Math.max(0, line.bottom - part.bottom);
}

/**
 * Safari may show the cursor above its keyboard by moving the visible part down the window instead
 * of scrolling the page. The editor takes the visible part to start at the top of the window, so it
 * would scroll a cursor that can be seen out of sight. Its scroll is still needed sideways; only
 * the page is put in the right place afterwards, before anything is drawn.
 */
function inMovedPart(bar: Bar) {
  return EditorView.scrollHandler.of((view, cursor) => {
    const free = freePart(bar);
    const line = lineAt(view, cursor.head);
    if (free.top < 1 || !line) return false;
    const pageTop = pageTopFor(line, free);
    view.requestMeasure({ read: () => null, write: () => window.scrollTo(window.scrollX, pageTop) });
    return false;
  });
}

/**
 * The keyboard opens after a tap has placed the cursor, and the bar moves up with it, maybe over
 * the cursor. This shows the cursor again once, and not on every change of the window: that
 * would fight with a learner who scrolls.
 */
function revealAfterKeyboard(bar: Bar) {
  return ViewPlugin.define((view) => {
    const visible = window.visualViewport;
    // Pinching makes the visible part smaller too, but the page keeps its size.
    const currentHeight = () => (visible ? visible.height * visible.scale : 0);
    let height = currentHeight();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const settle = () => {
      const lost = height - currentHeight();
      height = currentHeight();
      const line = lineAt(view, view.state.selection.main.head);
      if (lost < KEYBOARD_PX || !view.hasFocus || !line) return;
      const free = freePart(bar);
      const after = Math.min(LINES_AFTER * line.height, free.bottom - free.top - line.height);
      window.scrollTo(window.scrollX, pageTopFor(line, { ...free, bottom: free.bottom - after }));
    };
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, SETTLED_MS);
    };
    visible?.addEventListener("resize", onResize);
    return {
      destroy() {
        clearTimeout(timer);
        visible?.removeEventListener("resize", onResize);
      },
    };
  });
}
