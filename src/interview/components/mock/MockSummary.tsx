"use client";

import { useTranslations } from "next-intl";
import { getQuestion } from "../../content";
import { Link } from "../../i18n/navigation";
import { useDuration } from "../../i18n/use-duration";
import { useLocalized } from "../../i18n/use-localized";
import { answerCount, weakTopics } from "../../logic/mock";
import type { MockAnswer, MockRecord } from "../../storage/schema";
import { PageColumn, PageTitle } from "../ui/Page";
import { InlineText } from "../ui/RichText";
import { buttonPrimary, linkSecondary } from "../ui/styles";
import { TopicName } from "../ui/TopicName";

/** How the time ran out: on this page, while the learner was away, or not at all. */
export type TimeUp = "now" | "away" | null;

const ANSWER_COLOR: Record<MockAnswer, string> = { known: "text-known", unknown: "text-unknown", skipped: "text-muted" };

/** The result of an interview: the score, the topics to go back to, and every answer. */
export function MockSummary({ result, timeUp, onAgain }: { result: MockRecord; timeUp: TimeUp; onAgain: () => void }) {
  const t = useTranslations("mock");
  const duration = useDuration();
  const skipped = answerCount(result, "skipped");

  return (
    <PageColumn>
      {timeUp ? (
        <p role="status" className="mb-3 font-semibold text-unknown">
          {timeUp === "away" ? t("timeUpAway") : t("timeUp")}
        </p>
      ) : null}
      <PageTitle focusOnMount>{t("summaryTitle")}</PageTitle>
      <p className="mt-3 text-lg">
        {t("summaryLine", { known: answerCount(result, "known"), total: result.answers.length, duration: duration(result.durationSeconds) })}
      </p>
      {skipped > 0 ? <p className="mt-1 text-muted">{t("skippedLine", { count: skipped })}</p> : null}

      <WeakTopics result={result} />
      <Answers result={result} />

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={onAgain} className={buttonPrimary}>
          {t("again")}
        </button>
        {answerCount(result, "unknown") > 0 ? (
          <Link href="/search?missed=1" className={linkSecondary}>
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

/** Why there is no topic to review. "Well done" is only for a learner who answered everything. */
function noWeakTopics(result: MockRecord): "weakNone" | "weakNoneAnswered" | "weakUnknown" {
  if (answerCount(result, "skipped") === 0) return "weakNone";
  return answerCount(result, "known") > 0 ? "weakNoneAnswered" : "weakUnknown";
}

function WeakTopics({ result }: { result: MockRecord }) {
  const t = useTranslations("mock");
  const weak = weakTopics(result);
  return (
    <section className="mt-10" aria-labelledby="weak-title">
      <h2 id="weak-title" className="text-xl font-bold">
        {t("weakTitle")}
      </h2>
      {weak.length === 0 ? (
        <p className="mt-3 text-muted">{t(noWeakTopics(result))}</p>
      ) : (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {weak.map(({ topic, missed, asked }) => (
            <li key={topic.id}>
              <Link href={`/topics/${topic.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-4 hover:bg-surface-2">
                <TopicName topic={topic} className="font-semibold" />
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
      <ol className="mt-3">
        {result.answers.map(({ questionId, answer }, i) => {
          const question = getQuestion(questionId);
          if (!question) return null;
          return (
            <li key={questionId} className="flex gap-3">
              <span className="min-w-6 shrink-0 py-2 font-semibold text-muted">{i + 1}</span>
              <Link href={`/questions/${question.id}`} className="min-w-0 max-w-text flex-1 py-2 underline decoration-line underline-offset-4 hover:decoration-ink">
                <span className="me-2">
                  <InlineText text={text(question.prompt)} />
                </span>
                <span className={`inline-block text-sm font-semibold ${ANSWER_COLOR[answer]}`}>({t(`answer.${answer}`)})</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
