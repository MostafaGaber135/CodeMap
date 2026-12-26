"use client";

import { useLocale, useTranslations } from "next-intl";
import { getQuestion } from "../../content";
import { formatDay } from "../../i18n/format";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { today } from "../../logic/days";
import { upcomingReviews } from "../../logic/review";
import { useData } from "../../storage/store";
import { PageColumn, PageTitle } from "../ui/Page";
import { InlineText } from "../ui/RichText";
import { buttonPrimary, linkSecondary } from "../ui/styles";

/** Nothing to review today, and when the next review is. */
export function NothingDue() {
  const t = useTranslations("review");
  const locale = useLocale();
  const next = upcomingReviews(useData(), today())[0];
  return (
    <PageColumn>
      <PageTitle>{t("title")}</PageTitle>
      <p className="mt-4 text-lg text-muted">{t("intro")}</p>
      <div className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-bold">{t("emptyTitle")}</h2>
        <p className="mt-2 text-muted">{next ? t("emptyNext", { date: formatDay(locale, next.dueOn) }) : t("emptyNever")}</p>
        <Link href="/" className={`${buttonPrimary} mt-5`}>
          {t("emptyAction")}
        </Link>
      </div>
      <UpcomingReviews />
    </PageColumn>
  );
}

/** The end of today's review. */
export function ReviewDone({ known, total }: { known: number; total: number }) {
  const t = useTranslations("review");
  return (
    <PageColumn>
      <PageTitle focusOnMount>{t("doneTitle")}</PageTitle>
      <p className="mt-4 text-lg">{t("doneBody", { known, total })}</p>
      <Link href="/" className={`${linkSecondary} mt-6`}>
        {t("emptyAction")}
      </Link>
      <UpcomingReviews />
    </PageColumn>
  );
}

function UpcomingReviews() {
  const t = useTranslations("review");
  const locale = useLocale();
  const text = useLocalized();
  const upcoming = upcomingReviews(useData(), today());
  if (upcoming.length === 0) return null;
  return (
    <section aria-labelledby="upcoming-title" className="mt-10">
      <h2 id="upcoming-title" className="text-lg font-bold">
        {t("upcomingTitle")}
      </h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {upcoming.map(({ id, dueOn }) => {
          const question = getQuestion(id);
          if (!question) return null;
          return (
            <li key={id} className="flex flex-col items-start gap-x-4 pt-1 pb-3 sm:flex-row sm:items-baseline sm:justify-between sm:pb-1">
              <Link href={`/questions/${id}`} className="min-w-0 py-2 underline decoration-line underline-offset-4 hover:decoration-ink">
                <InlineText text={text(question.prompt)} />
              </Link>
              <span className="shrink-0 text-sm text-muted">{t("upcomingItem", { date: formatDay(locale, dueOn) })}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
