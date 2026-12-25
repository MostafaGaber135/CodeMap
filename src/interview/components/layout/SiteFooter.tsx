import NextLink from "next/link";
import { useTranslations } from "next-intl";
import { Link } from "../../i18n/navigation";

export function SiteFooter() {
  const t = useTranslations("footer");
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-6 text-sm text-muted sm:px-6">
        <p>
          {t("note")}{" "}
          <Link href="/progress#data" className="underline decoration-line underline-offset-4 hover:text-ink">
            {t("data")}
          </Link>
        </p>
        {/* The old site has its own root layout, so this is a full page load. next/link on purpose:
            the i18n Link would turn "/" into "/ar". */}
        <NextLink href="/" className="underline decoration-line underline-offset-4 hover:text-ink">
          {t("oldSite")}
        </NextLink>
      </div>
    </footer>
  );
}
