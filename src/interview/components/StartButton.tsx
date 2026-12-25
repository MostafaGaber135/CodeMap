"use client";

import Link from "next/link";
import { itemHref } from "../content";
import { basePath, getDictionary } from "../i18n";
import { itemStatus, nextItem } from "../progress/derive";
import { useProgress } from "../progress/store";

/** The one main button: goes to the next step, and says so in words that match the progress. */
export function StartButton() {
  const t = getDictionary();
  const progress = useProgress();
  const next = nextItem(progress);
  const hasProgress = Object.keys(progress.questions).length + Object.keys(progress.challenges).length > 0;

  let href = `${basePath()}/mock`;
  let label = t.home.allDone;
  if (next) {
    href = itemHref(next);
    label = !hasProgress ? t.home.start : itemStatus(next, progress) === "new" ? t.home.continue : t.home.review;
  }

  return (
    <Link
      href={href}
      className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-accent px-7 text-[1.05rem] font-semibold text-accent-ink transition-transform hover:-translate-y-0.5"
    >
      {label}
      <svg viewBox="0 0 20 20" className="size-5 rtl:-scale-x-100" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 10h12M11 5l5 5-5 5" />
      </svg>
    </Link>
  );
}
