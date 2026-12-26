"use client";

import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { SelectProps } from "./Select";

const GAP = 6;
const WINDOW_EDGE = 12;
const TALLEST = 420;
/** Below this height, the list opens above the button when there is more room. */
const ENOUGH = 260;
const PAGE_STEP = 8;
const TYPING_PAUSE_MS = 600;

interface Props extends SelectProps {
  id: string;
  chevron: React.ReactNode;
}

/**
 * The site's own list, built as a "select-only combobox": the focus stays on the button, and
 * aria-activedescendant tells a screen reader which option the keys are on.
 */
export function SelectList({ id, label, labelClassName, fieldClassName, value, groups, onChange, chevron }: Props) {
  const options = groups.flatMap((group) => group.options);
  const selected = Math.max(0, options.findIndex((option) => option.value === value));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(selected);
  const { button, list } = usePlacement(open, () => setOpen(false));
  const findByTyping = useTypeahead(options.map((option) => option.label));
  const optionId = (index: number) => `${id}-${index}`;

  // Only the list scrolls to the active option, never the page.
  useLayoutEffect(() => {
    const box = list.current;
    const option = box?.querySelector<HTMLElement>("[data-active]");
    if (!open || !box || !option) return;
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    if (active === 0) box.scrollTo(0, 0);
    else if (top < box.scrollTop) box.scrollTo(0, top - GAP);
    else if (bottom > box.scrollTop + box.clientHeight) box.scrollTo(0, bottom - box.clientHeight + GAP);
  }, [open, active, list]);

  function show(index: number) {
    // Safari does not focus a button that is pressed.
    button.current?.focus({ preventScroll: true });
    setActive(Math.min(options.length - 1, Math.max(0, index)));
    setOpen(true);
  }

  function choose(index: number) {
    setOpen(false);
    if (options[index].value !== value) onChange(options[index].value);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.ctrlKey || e.metaKey) return;
    const found = findByTyping(e.key, open ? active : selected);
    const step = { ArrowDown: 1, ArrowUp: -1, PageDown: PAGE_STEP, PageUp: -PAGE_STEP }[e.key];
    if (found !== null) show(found);
    else if (e.key === "Home") show(0);
    else if (e.key === "End") show(options.length - 1);
    else if (e.key === "Enter" || e.key === " " || (e.altKey && e.key === "ArrowUp")) {
      if (open) choose(active);
      else show(selected);
    } else if (step) show(open ? active + step : selected);
    else if (e.key === "Escape" && open) setOpen(false);
    else {
      // Tab takes the option and moves on, as in the browser's own list.
      if (e.key === "Tab" && open) choose(active);
      return;
    }
    e.preventDefault();
  }

  return (
    <div>
      <label
        id={`${id}-label`}
        htmlFor={id}
        onClick={(e) => {
          // The label of a button would press it. The label of a list only gives it the focus.
          e.preventDefault();
          button.current?.focus();
        }}
        className={labelClassName}
      >
        {label}
      </label>
      <div className="relative mt-1.5">
        <button
          ref={button}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-labelledby={`${id}-label`}
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open ? optionId(active) : undefined}
          onClick={() => (open ? setOpen(false) : show(selected))}
          onKeyDown={handleKey}
          onBlur={() => setOpen(false)}
          className={fieldClassName}
        >
          {options[selected].label}
        </button>
        {chevron}
        <div
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          hidden={!open}
          // A press in the list, also on its scroll bar, leaves the focus on the button.
          onMouseDown={(e) => e.preventDefault()}
          className="absolute start-0 z-30 w-max max-w-88 min-w-full overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-1.5 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.35)]"
        >
          {groups.map((group, g) => {
            const start = groups.slice(0, g).reduce((sum, before) => sum + before.options.length, 0);
            return (
              <div key={g} role={group.label ? "group" : "presentation"} aria-labelledby={group.label ? `${id}-group-${g}` : undefined}>
                {group.label ? (
                  <div id={`${id}-group-${g}`} role="presentation" className="px-3 pt-3 pb-1 text-sm font-semibold text-muted">
                    {group.label}
                  </div>
                ) : null}
                {group.options.map((option, i) => {
                  const index = start + i;
                  return (
                    <div
                      key={option.value}
                      id={optionId(index)}
                      role="option"
                      aria-selected={index === selected}
                      data-active={index === active || undefined}
                      onPointerMove={() => setActive(index)}
                      onClick={() => choose(index)}
                      className="flex min-h-target cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-1.5 leading-normal aria-selected:font-semibold data-active:bg-surface-2"
                    >
                      <span className="min-w-0">{option.label}</span>
                      <CheckMark shown={index === selected} />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CheckMark({ shown }: { shown: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className={`size-4 shrink-0 ${shown ? "" : "invisible"}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="m4.5 10.5 3.75 3.75 7.25-8" />
    </svg>
  );
}

/** Keeps the open list inside the window: under the button, or above it when there is more room. */
function usePlacement(open: boolean, close: () => void) {
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const buttonLeftWindow = useEffectEvent(close);
  useLayoutEffect(() => {
    if (!open) return;
    function place() {
      const field = button.current?.getBoundingClientRect();
      const box = list.current;
      if (!field || !box) return;
      if (field.bottom < 0 || field.top > window.innerHeight) return buttonLeftWindow();
      const below = window.innerHeight - field.bottom - GAP - WINDOW_EDGE;
      const above = field.top - GAP - WINDOW_EDGE;
      const goesUp = below < Math.min(box.scrollHeight, ENOUGH) && above > below;
      box.style.maxHeight = `${Math.min(TALLEST, goesUp ? above : below)}px`;
      box.style.top = goesUp ? "auto" : `calc(100% + ${GAP}px)`;
      box.style.bottom = goesUp ? `calc(100% + ${GAP}px)` : "auto";
    }
    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [open]);
  return { button, list };
}

/** Finds an option by its first letters. The same letter again goes to the next one with it. */
function useTypeahead(labels: string[]) {
  const typed = useRef({ text: "", at: 0 });
  return (key: string, from: number): number | null => {
    const now = Date.now();
    const text = now - typed.current.at < TYPING_PAUSE_MS ? typed.current.text : "";
    if (key.length !== 1 || (key === " " && !text)) return null;
    const next = text + key.toLowerCase();
    typed.current = { text: next, at: now };
    const sameLetter = [...next].every((letter) => letter === next[0]);
    const wanted = sameLetter ? next[0] : next;
    const first = sameLetter ? from + 1 : from;
    for (let i = 0; i < labels.length; i++) {
      const index = (first + i) % labels.length;
      if (labels[index].toLowerCase().startsWith(wanted)) return index;
    }
    return from;
  };
}
