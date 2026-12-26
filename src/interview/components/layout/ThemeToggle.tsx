"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { setTheme } from "../../storage/actions";
import { useData, useIsClient } from "../../storage/store";
import { iconButton } from "../ui/styles";

const systemSetting = () => window.matchMedia("(prefers-color-scheme: dark)");

function onSystemChange(listener: () => void) {
  const media = systemSetting();
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

/** The learner's choice, or the system's setting until there is one. */
function useIsDark(): boolean {
  const { theme } = useData().prefs;
  const systemIsDark = useSyncExternalStore(
    onSystemChange,
    () => systemSetting().matches,
    () => false
  );
  return theme ? theme === "dark" : systemIsDark;
}

export function ThemeToggle() {
  const t = useTranslations("theme");
  // The server cannot know the theme: it renders a neutral button, filled in after hydration.
  const isKnown = useIsClient();
  const dark = useIsDark();

  // THEME_SCRIPT has set the theme before the first paint. But React writes <html> again when the
  // language changes, and on a 404 page, and no script runs then: this sets it before anything is drawn.
  useLayoutEffect(() => {
    if (!isKnown) return;
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.style.colorScheme = dark ? "dark" : "light";
  }, [isKnown, dark]);

  const label = dark ? t("toLight") : t("toDark");
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={`${iconButton} text-ink transition-colors`}
    >
      {/* Sun in dark mode (switch to light), moon in light mode. Hidden until known. */}
      <svg viewBox="0 0 24 24" className={`size-5 ${isKnown ? "" : "opacity-0"}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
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
