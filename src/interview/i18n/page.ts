import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { infoPages, type InfoPageId } from "../content";
import { pageMetadata } from "./metadata";
import type { AppLocale } from "./routing";

export interface LocalePageProps {
  params: Promise<{ locale: string }>;
}

/**
 * The language of a page, also handed to next-intl so the page can be rendered ahead of time.
 * The layout has already answered 404 for any other value, so the cast only narrows the type.
 */
export async function pageLocale(params: Promise<{ locale: string }>): Promise<AppLocale> {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  return locale;
}

/** `generateMetadata` for a page whose title and description are the `title` and `intro` messages of a namespace. */
export function titledPageMetadata(path: string, namespace: "mock" | "notesPage" | "progress" | "review" | "search") {
  return async function generateMetadata({ params }: LocalePageProps): Promise<Metadata> {
    const locale = await pageLocale(params);
    const t = await getTranslations({ locale, namespace });
    return pageMetadata(locale, path, { title: t("title"), description: t("intro") });
  };
}

/** `generateMetadata` for a page about the site itself. */
export function infoPageMetadata(id: InfoPageId) {
  return async function generateMetadata({ params }: LocalePageProps): Promise<Metadata> {
    const locale = await pageLocale(params);
    const { title, description } = infoPages[id];
    return pageMetadata(locale, `/${id}`, { title: title[locale], description: description[locale] });
  };
}
