import type { MetadataRoute } from "next";
import { languageVersions, publicPaths, SITE_URL } from "@/interview/i18n/metadata";
import { routing } from "@/interview/i18n/routing";

const absolute = (path: string) => new URL(path, SITE_URL).href;

/** Every public page in every language, each with the addresses of its other languages. */
export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.flatMap((path) => {
    const languages = Object.fromEntries(Object.entries(languageVersions(path)).map(([language, address]) => [language, absolute(address)]));
    return routing.locales.map((locale) => ({ url: absolute(`/${locale}${path}`), alternates: { languages } }));
  });
}
