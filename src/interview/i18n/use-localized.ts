import { useLocale } from "next-intl";
import type { LocalizedText } from "../content/types";

/** Picks the current language's text from content. Works in server and client components. */
export function useLocalized(): (text: LocalizedText) => string {
  const locale = useLocale();
  return (text) => text[locale];
}
