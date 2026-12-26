import { EditorView, ViewPlugin } from "@codemirror/view";

/** More than a browser's own bars, which come and go while scrolling, and less than any keyboard. */
const KEYBOARD_PX = 120;
/** A keyboard slides in, so the window may lose its height in several steps. */
const SETTLED_MS = 100;

/** Keeps the cursor above a bar that may lie over the last lines, also when a phone's keyboard opens. */
export function cursorInView(bar: () => HTMLElement | null) {
  return [EditorView.coveredMargins.of((view) => coveredBy(bar(), view)), revealAfterKeyboard];
}

function coveredBy(bar: HTMLElement | null, view: EditorView) {
  if (!bar) return null;
  const { top } = bar.getBoundingClientRect();
  return top < view.dom.getBoundingClientRect().bottom ? { elt: bar, bottom: top } : null;
}

/**
 * The keyboard opens after a tap has placed the cursor, and the bar moves up with it, maybe over
 * the cursor. This shows the cursor again once, and not on every change of the window: that
 * would fight with a learner who scrolls.
 */
const revealAfterKeyboard = ViewPlugin.define((view) => {
  const visible = window.visualViewport;
  // Pinching makes the visible part smaller too, but the page keeps its size.
  const currentHeight = () => (visible ? visible.height * visible.scale : 0);
  let height = currentHeight();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const settle = () => {
    const lost = height - currentHeight();
    height = currentHeight();
    if (lost > KEYBOARD_PX && view.hasFocus) view.dispatch({ effects: EditorView.scrollIntoView(view.state.selection.main.head) });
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
