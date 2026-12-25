import type { Metadata } from "next";
import { routing, type AppLocale } from "./routing";

/** Where the site is served. Used to make hreflang and canonical links absolute. */
export const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://code-map-psi.vercel.app");

/**
 * Title, canonical link and hreflang alternates for a page. `path` is the page without the
 * language, e.g. "/questions/js-equality" or "" for the home page.
 */
export function pageMetadata(locale: AppLocale, path: string, title?: string, description?: string): Metadata {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = `/${l}${path}`;
  languages["x-default"] = `/${routing.defaultLocale}${path}`;
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: `/${locale}${path}`, languages },
    openGraph: { locale: locale === "ar" ? "ar_AR" : "en_US", ...(title ? { title } : {}) },
  };
}
