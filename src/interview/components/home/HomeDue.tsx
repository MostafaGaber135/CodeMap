"use client";

import { useLocale, useTranslations } from "next-intl";
import { questions } from "../../content";
import { clock, formatDay } from "../../i18n/format";
import { Link } from "../../i18n/navigation";
import { discardMock } from "../../storage/actions";
import { remainingSeconds } from "../../logic/mock";
import { dueQuestionIds, today, upcomingReviews } from "../../logic/review";
import { useData, useIsClient } from "../../storage/store";
import { buttonPrimary, linkSecondary } from "../ui/styles";

const ORDER = questions.map((q) => q.id);

/** Home: how many questions are due today, and an unfinished interview if there is one. */
export function HomeDue() {
  const t = useTranslations("home");
  const tm = useTranslations("mock");
  const locale = useLocale();
  const data = useData();
  const isClient = useIsClient();
  if (!isClient) return <div className="min-h-[5.5rem]" aria-hidden="true" />;

  const due = dueQuestionIds(data, today(), ORDER).length;
  const next = upcomingReviews(data, today(), ORDER)[0];
  const session = data.mockSession;
  const left = session ? remainingSeconds(session, new Date()) : 0;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section aria-labelledby="due-title" className={`rounded-2xl border p-5 ${due > 0 ? "border-unknown/40 bg-unknown-soft" : "border-line bg-surface"}`}>
        <h2 id="due-title" className="font-semibold">
          {t("dueTitle")}
        </h2>
        {due > 0 ? (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <p className="text-lg font-semibold text-unknown">{t("dueSome", { count: due })}</p>
            <Link href="/review" className={buttonPrimary}>
              {t("dueAction")}
            </Link>
          </div>
        ) : (
          <p className="mt-1 text-muted">
            {t("dueNone")} {next ? t("dueNext", { date: formatDay(locale, next.dueOn) }) : t("dueEmpty")}
          </p>
        )}
      </section>
      {session && left > 0 ? (
        <section aria-labelledby="resume-title" className="rounded-2xl border border-js/50 bg-js-soft p-5">
          <h2 id="resume-title" className="font-semibold">
            {tm("resumeTitle")}
          </h2>
          <p className="mt-1">{tm("resumeBody", { index: session.index + 1, total: session.questionIds.length, time: clock(left) })}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/mock" className={buttonPrimary}>
              {tm("resume")}
            </Link>
            <button type="button" onClick={() => discardMock()} className={linkSecondary}>
              {tm("discard")}
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
