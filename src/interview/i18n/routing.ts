import { defineRouting } from "next-intl/routing";

// Every page names its language in its address: /ar (default) or /en. Addresses without one are
// redirected by src/proxy.ts.
export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  localePrefix: "always",
  // Remembers the language a visitor switched to, for a year, so "/" opens in it next time. The
  // privacy page says so.
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});

export type AppLocale = (typeof routing.locales)[number];

export const localeDirection: Record<AppLocale, "rtl" | "ltr"> = { ar: "rtl", en: "ltr" };
