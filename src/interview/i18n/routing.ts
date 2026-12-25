import { defineRouting } from "next-intl/routing";

// The interview product lives under /ar (default) and /en. The old site keeps "/" and its own
// routes, so there is no middleware and no automatic redirect: every URL names its language.
export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];

export const localeDirection: Record<AppLocale, "rtl" | "ltr"> = { ar: "rtl", en: "ltr" };
