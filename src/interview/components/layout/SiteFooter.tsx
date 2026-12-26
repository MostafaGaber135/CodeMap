import NextLink from "next/link";
import { useTranslations } from "next-intl";
import { Link } from "../../i18n/navigation";
import { linkText } from "../ui/styles";

export function SiteFooter() {
  const t = useTranslations("footer");
  return (
    <footer className="mt-16 border-t border-line pb-[calc(var(--floating)+var(--safe-bottom))]">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-6 px-gutter py-3 text-sm text-muted">
        <p className="flex flex-wrap items-center gap-x-1.5">
          {t("note")}{" "}
          <Link href="/progress#data" className={`${linkText} hover:text-ink`}>
            {t("data")}
          </Link>
        </p>
        {/* The old site has its own root layout, so this is a full page load. next/link on purpose:
            the i18n Link would turn "/" into "/ar". */}
        <NextLink href="/" className={`${linkText} hover:text-ink`}>
          {t("oldSite")}
        </NextLink>
      </div>
    </footer>
  );
}
