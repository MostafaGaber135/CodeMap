import { useLocale, useTranslations } from "next-intl";
import { infoPageIds, infoPages } from "../../content";
import { Link } from "../../i18n/navigation";
import { SavedWhere } from "../account/SavedWhere";
import { linkText } from "../ui/styles";

export function SiteFooter() {
  const t = useTranslations("footer");
  const locale = useLocale();
  return (
    <footer className="mt-16 border-t border-line pb-(--safe-bottom)">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-6 px-gutter py-3 text-sm text-muted">
        <p className="flex flex-wrap items-center gap-x-1.5">
          <SavedWhere />{" "}
          <Link href="/progress#data" className={`${linkText} hover:text-ink`}>
            {t("data")}
          </Link>
        </p>
        {/* Each link has room for a finger, and the text still lines up with the page's edges. */}
        <nav aria-label={t("aboutLabel")} className="-mx-overhang flex flex-wrap items-center gap-x-1">
          {infoPageIds.map((id) => (
            <Link key={id} href={`/${id}`} className={`${linkText} px-2 hover:text-ink`}>
              {infoPages[id].title[locale]}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
