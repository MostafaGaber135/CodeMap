"use client";

import { useEffect, useRef } from "react";

/** Safari may announce the keyboard before it says where the visible part is (WebKit bug 237851). */
const LATE_MS = 50;

const isTyping = () => !!document.activeElement?.matches("input, textarea, [contenteditable=true]");

/**
 * An iPhone draws its keyboard over the page and only `visualViewport` knows. This tells CSS how
 * much of the window is covered (`--keyboard`) and how much is left (`--visible-height`), so bars
 * and sheets stay above the keyboard. Android makes the page shorter instead (see `viewport` in
 * the layout), and then nothing here changes.
 */
export function KeyboardInset() {
  const probe = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const visible = window.visualViewport;
    if (!visible) return;
    const { style } = document.documentElement;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const update = () => {
      // The probe is as tall as a fixed element can be. innerHeight is not, while Safari's bars move.
      const full = probe.current?.getBoundingClientRect().height ?? 0;
      const isPinched = visible.scale > 1.01;
      // Without a field in focus there is no keyboard, but some Safari versions keep its old numbers.
      if (isPinched || !isTyping() || full - visible.height < 1) {
        style.removeProperty("--keyboard");
        style.removeProperty("--visible-height");
        return;
      }
      // offsetTop: Safari may have moved the visible part down the page to show the field.
      style.setProperty("--keyboard", `${Math.max(0, Math.round(full - visible.height - visible.offsetTop))}px`);
      style.setProperty("--visible-height", `${Math.round(visible.height)}px`);
    };
    const updateLater = () => {
      clearTimeout(timer);
      timer = setTimeout(update, LATE_MS);
    };
    const onChange = () => {
      update();
      updateLater();
    };
    visible.addEventListener("resize", onChange);
    visible.addEventListener("scroll", onChange);
    document.addEventListener("focusout", updateLater);
    return () => {
      clearTimeout(timer);
      visible.removeEventListener("resize", onChange);
      visible.removeEventListener("scroll", onChange);
      document.removeEventListener("focusout", updateLater);
    };
  }, []);
  return <div ref={probe} aria-hidden="true" className="invisible fixed inset-y-0 start-0 w-0" />;
}
