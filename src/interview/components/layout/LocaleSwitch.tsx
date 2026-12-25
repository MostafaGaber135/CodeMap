"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, usePathname } from "../../i18n/navigation";

/** Switches language and stays on the same page (and the same search, on the search page). */
export function LocaleSwitch({ keepQuery }: { keepQuery: boolean }) {
  const locale = useLocale();
  const t = useTranslations("locale");
  const pathname = usePathname();
  const other = locale === "ar" ? "en" : "ar";
  return keepQuery ? <WithQuery pathname={pathname} other={other} label={t("switchLabel")} text={t("switchTo")} /> : (
    <SwitchLink href={pathname} other={other} label={t("switchLabel")} text={t("switchTo")} />
  );
}

function WithQuery({ pathname, other, label, text }: { pathname: string; other: "ar" | "en"; label: string; text: string }) {
  const params = useSearchParams();
  const query = params.toString();
  return <SwitchLink href={query ? `${pathname}?${query}` : pathname} other={other} label={label} text={text} />;
}

function SwitchLink({ href, other, label, text }: { href: string; other: "ar" | "en"; label: string; text: string }) {
  return (
    <Link
      href={href}
      locale={other}
      hrefLang={other}
      lang={other}
      title={label}
      className="inline-flex h-10 items-center rounded-full border border-line px-3 text-sm font-semibold hover:bg-surface-2"
    >
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">{text}</span>
    </Link>
  );
}
