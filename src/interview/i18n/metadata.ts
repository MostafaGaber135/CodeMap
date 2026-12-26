import type { Metadata } from "next";
import { infoPageIds, itemHref, studyRoute, topics } from "../content";
import { messages } from "./messages";
import { routing, type AppLocale } from "./routing";

/** Where the site is served. Makes the addresses in page heads and in the sitemap absolute. */
export const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://code-map-psi.vercel.app");

/**
 * The pages search engines may list, without the language. Search, review, notes and progress are
 * left out: they only show what the visitor typed or what their own browser has saved.
 */
export const publicPaths: string[] = [
  "",
  ...topics.map(({ id }) => `/topics/${id}`),
  ...studyRoute.map(itemHref),
  "/mock",
  ...infoPageIds.map((id) => `/${id}`),
];

/** The addresses of a page in every language, for hreflang. Other languages get the default one. */
export function languageVersions(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(routing.locales.map((locale) => [locale, `/${locale}${path}`])),
    "x-default": `/${routing.defaultLocale}${path}`,
  };
}

/** The first sentences of a text, about as much as a search result shows. */
export function excerpt(text: string, max = 160): string {
  const line = text.replace(/\s+/g, " ").trim();
  if (line.length <= max) return line;
  const start = line.slice(0, max + 1);
  const sentenceEnd = Math.max(...[". ", "? ", "؟ ", "! "].map((end) => start.lastIndexOf(end)));
  return sentenceEnd > max / 2 ? start.slice(0, sentenceEnd + 1) : `${start.slice(0, start.lastIndexOf(" "))}…`;
}

const OPEN_GRAPH_LOCALE: Record<AppLocale, string> = { ar: "ar_AR", en: "en_US" };

/**
 * What a page says about itself to search engines and link previews. `path` is the page without the
 * language, e.g. "/questions/js-equality" or "" for the home page.
 */
export function pageMetadata(locale: AppLocale, path: string, { title, description }: { title: string; description: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: `/${locale}${path}`, languages: languageVersions(path) },
    ...(publicPaths.includes(path) ? {} : { robots: { index: false } }),
    openGraph: {
      type: "website",
      siteName: "CodeMap",
      locale: OPEN_GRAPH_LOCALE[locale],
      url: `/${locale}${path}`,
      title,
      description,
      images: [{ url: `/link-preview-${locale}.png`, width: 1200, height: 630, alt: messages[locale].meta.imageAlt }],
    },
  };
}
