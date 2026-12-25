"use client";

import { useSyncExternalStore } from "react";
import { getDictionary } from "../i18n";
import { THEME_KEY } from "./theme";

function apply(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
}

// The theme lives on <html class="dark">, set before paint by THEME_SCRIPT.
// This store reads it, and follows the system setting while the learner has not chosen one.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = (e: MediaQueryListEvent) => {
    try {
      if (localStorage.getItem(THEME_KEY)) return;
    } catch {}
    apply(e.matches);
  };
  media.addEventListener("change", onSystemChange);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", onSystemChange);
  };
}
const getSnapshot = () => document.documentElement.classList.contains("dark");
/** The server cannot know the theme: render a neutral button and fill it in after hydration. */
const getServerSnapshot = () => null;

export function ThemeToggle() {
  const t = getDictionary();
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    apply(next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {}
  }

  const label = dark ? t.theme.toLight : t.theme.toDark;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="inline-flex size-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-surface-2"
    >
      {/* Sun in dark mode (switch to light), moon in light mode. Hidden until known. */}
      <svg viewBox="0 0 24 24" className={`size-5 ${dark === null ? "opacity-0" : ""}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
          </>
        ) : (
          <path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6Z" />
        )}
      </svg>
    </button>
  );
}
