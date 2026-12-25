"use client";

import { useTranslations } from "next-intl";
import { getQuestion } from "../../content";
import { Link } from "../../i18n/navigation";
import { useDuration } from "../../i18n/use-duration";
import { useLocalized } from "../../i18n/use-localized";
import { knownCount, weakTopics } from "../../logic/mock";
import type { MockAnswer, MockRecord } from "../../storage/schema";
import { LineBadge } from "../ui/LineBadge";
import { PageColumn, PageTitle } from "../ui/Page";
import { InlineText } from "../ui/RichText";
import { buttonPrimary, linkSecondary } from "../ui/styles";

/** How the time ran out: on this page, while the learner was away, or not at all. */
export type TimeUp = "now" | "away" | null;

const ANSWER_COLOR: Record<MockAnswer, string> = { known: "text-known", unknown: "text-unknown", skipped: "text-muted" };

/** The result of an interview: the score, the topics to go back to, and every answer. */
export function MockSummary({ result, timeUp, onAgain }: { result: MockRecord; timeUp: TimeUp; onAgain: () => void }) {
  const t = useTranslations("mock");
  const duration = useDuration();
  const missedAny = result.answers.some((a) => a.answer === "unknown");

  return (
    <PageColumn>
      {timeUp ? (
        <p role="status" className="mb-3 font-semibold text-unknown">
          {timeUp === "away" ? t("timeUpAway") : t("timeUp")}
        </p>
      ) : null}
      <PageTitle focusOnMount>{t("summaryTitle")}</PageTitle>
      <p className="mt-3 text-lg">
        {t("summaryLine", { known: knownCount(result), total: result.answers.length, duration: duration(result.durationSeconds) })}
      </p>

      <WeakTopics result={result} />
      <Answers result={result} />

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={onAgain} className={buttonPrimary}>
          {t("again")}
        </button>
        {missedAny ? (
          <Link href="/review" className={linkSecondary}>
            {t("toReview")}
          </Link>
        ) : null}
        <Link href="/" className={linkSecondary}>
          {t("toMap")}
        </Link>
      </div>
    </PageColumn>
  );
}

function WeakTopics({ result }: { result: MockRecord }) {
  const t = useTranslations("mock");
  const text = useLocalized();
  const weak = weakTopics(result);
  return (
    <section className="mt-10" aria-labelledby="weak-title">
      <h2 id="weak-title" className="text-xl font-bold">
        {t("weakTitle")}
      </h2>
      {weak.length === 0 ? (
        <p className="mt-3 text-muted">{t("weakNone")}</p>
      ) : (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {weak.map(({ topic, missed, asked }) => (
            <li key={topic.id}>
              <Link href={`/topics/${topic.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-4 hover:bg-surface-2">
                <span className="flex items-center gap-3">
                  <LineBadge track={topic.track} />
                  <span className="font-semibold">
                    <InlineText text={text(topic.title)} />
                  </span>
                </span>
                <span className="text-sm text-unknown">{t("weakItem", { missed, asked })}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Answers({ result }: { result: MockRecord }) {
  const t = useTranslations("mock");
  const text = useLocalized();
  return (
    <section className="mt-10" aria-labelledby="answers-title">
      <h2 id="answers-title" className="text-xl font-bold">
        {t("answersTitle")}
      </h2>
      <ol className="mt-4 space-y-3">
        {result.answers.map(({ questionId, answer }, i) => {
          const question = getQuestion(questionId);
          if (!question) return null;
          return (
            <li key={questionId} className="flex gap-3">
              <span className="w-5 shrink-0 font-semibold text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <Link href={`/questions/${question.id}`} className="underline decoration-line underline-offset-4 hover:decoration-ink">
                  <InlineText text={text(question.prompt)} />
                </Link>
                <span className={`ms-2 text-sm font-semibold ${ANSWER_COLOR[answer]}`}>({t(`answer.${answer}`)})</span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
