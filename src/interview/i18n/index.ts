import ar, { type Dictionary } from "./ar";
import type { Locale } from "../content/types";

// One locale today. To add English: write en.ts typed as Dictionary, add "en" to Locale,
// add the `en` text to the content files, and serve the pages under /en.
const dictionaries: Record<Locale, Dictionary> = { ar };

export const defaultLocale: Locale = "ar";

export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale];
}

/** URL prefix of the interview product for a locale. */
export function basePath(locale: Locale = defaultLocale): string {
  return `/${locale}`;
}

export type { Dictionary };
