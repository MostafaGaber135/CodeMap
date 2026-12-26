"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, usePathname } from "../../i18n/navigation";

/** Switches language and stays on the same page (and the same search, on the search page). */
export function LocaleSwitch({ keepQuery }: { keepQuery: boolean }) {
  return keepQuery ? <SwitchWithQuery /> : <SwitchLink query="" />;
}

// On its own because useSearchParams needs a Suspense boundary: the header shows the plain link
// until the address is known.
function SwitchWithQuery() {
  return <SwitchLink query={useSearchParams().toString()} />;
}

function SwitchLink({ query }: { query: string }) {
  const t = useTranslations("locale");
  const pathname = usePathname();
  const other = useLocale() === "ar" ? "en" : "ar";
  return (
    <Link
      href={query ? `${pathname}?${query}` : pathname}
      locale={other}
      hrefLang={other}
      lang={other}
      title={t("switchLabel")}
      className="inline-flex min-h-target items-center rounded-full border border-line px-3 text-sm font-semibold hover:bg-surface-2"
    >
      <span className="sr-only">{t("switchLabel")}</span>
      <span aria-hidden="true">{t("switchTo")}</span>
    </Link>
  );
}
