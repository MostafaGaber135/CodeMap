import { useLocale, useTranslations } from "next-intl";
import { infoPages, type InfoLink, type InfoPage, type InfoPageId } from "../../content";
import { Link } from "../../i18n/navigation";
import { CourseLinks } from "../ui/CourseLinks";
import { PageColumn, PageTitle } from "../ui/Page";
import { InlineText, RichText } from "../ui/RichText";
import { linkSecondary } from "../ui/styles";

function InfoLinks({ links }: { links: InfoLink[] }) {
  const t = useTranslations("common");
  const locale = useLocale();
  return (
    <ul className="mt-2 flex flex-wrap gap-x-6">
      {links.map(({ label, href }) => (
        <li key={href}>
          {href.startsWith("/") ? (
            <Link href={href} className={linkSecondary}>
              {label[locale]}
            </Link>
          ) : (
            <a href={href} target="_blank" rel="noopener noreferrer" className={linkSecondary}>
              {label[locale]}
              <span className="sr-only"> {t("newTab")}</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/** A page about the site itself: help, sources, privacy or terms. */
export function InfoArticle({ id }: { id: InfoPageId }) {
  const locale = useLocale();
  const page: InfoPage = infoPages[id];
  return (
    <PageColumn>
      <PageTitle>{page.title[locale]}</PageTitle>
      <RichText text={page.intro[locale]} className="mt-4 text-lg text-muted" />
      {page.sections.map(({ id, title, body, list, courses, links }) => (
        <section key={title.en} id={id} className="mt-10 scroll-mt-6">
          <h2 className="text-xl font-bold">{title[locale]}</h2>
          <RichText text={body[locale]} className="mt-2" />
          {list ? (
            <ul className="mt-3 max-w-text list-disc space-y-1.5 ps-6 marker:text-muted">
              {list.map((item) => (
                <li key={item.en}>
                  <InlineText text={item[locale]} />
                </li>
              ))}
            </ul>
          ) : null}
          {courses ? <CourseLinks courses={courses} /> : null}
          {links ? <InfoLinks links={links} /> : null}
        </section>
      ))}
    </PageColumn>
  );
}
