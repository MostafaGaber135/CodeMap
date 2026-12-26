import { dayToDate } from "../logic/days";
import type { AppLocale } from "./routing";

// Dates in the learner's own time zone, with Western digits in both languages (like the code
// beside them). Only used in the browser, where saved data lives.

/** "26 December" / "26 ديسمبر" for a local day like "2026-12-26"; the year only when it differs. */
export function formatDay(locale: AppLocale, day: string, now: Date = new Date()): string {
  const date = dayToDate(day);
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    ...(date.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}),
    numberingSystem: "latn",
  }).format(date);
}

/** "25 December 2026" for a timestamp. */
export function formatDate(locale: AppLocale, iso: string): string {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" }).format(new Date(iso));
}

/** "mm:ss" for the interview timer. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
