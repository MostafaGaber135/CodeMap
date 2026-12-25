"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getQuestion, questions } from "../../content";
import { formatDay } from "../../i18n/format";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { markQuestion } from "../../storage/actions";
import { dueQuestionIds, today, upcomingReviews, type ReviewOutcome } from "../../logic/review";
import type { QuestionStatus } from "../../storage/schema";
import { useData, useIsClient } from "../../storage/store";
import { AnswerPanel } from "../question/AnswerPanel";
import { buttonPrimary, linkSecondary } from "../ui/styles";
import { CodeBlock } from "../ui/CodeBlock";
import { InlineText } from "../ui/RichText";
import { SelfCheck } from "../question/SelfCheck";

const ORDER = questions.map((q) => q.id);

/** Today's due questions, one after another, then a short summary. */
export function ReviewSession() {
  const t = useTranslations("review");
  const isClient = useIsClient();
  const data = useData();
  // The list is fixed when the session starts: answering moves a question's date, and it must not
  // disappear from under the learner.
  const [queue, setQueue] = useState<string[] | null>(null);
  if (isClient && queue === null) setQueue(dueQuestionIds(data, today(), ORDER));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuestionStatus>>({});

  if (!isClient || queue === null) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
        <h1 className="text-3xl font-bold sm:text-4xl">{t("title")}</h1>
      </div>
    );
  }

  if (queue.length === 0) return <Empty />;
  if (index >= queue.length) {
    const known = Object.values(answers).filter((a) => a === "known").length;
    return <Done known={known} total={queue.length} />;
  }

  return (
    <Card
      key={queue[index]}
      id={queue[index]}
      index={index}
      total={queue.length}
      onAnswered={(status) => setAnswers((a) => ({ ...a, [queue[index]]: status }))}
      onNext={() => setIndex((i) => i + 1)}
      answered={answers[queue[index]] ?? null}
    />
  );
}

function Card({
  id,
  index,
  total,
  answered,
  onAnswered,
  onNext,
}: {
  id: string;
  index: number;
  total: number;
  answered: QuestionStatus | null;
  onAnswered: (status: QuestionStatus) => void;
  onNext: () => void;
}) {
  const t = useTranslations("review");
  const tq = useTranslations("question");
  const tc = useTranslations("common");
  const text = useLocalized();
  const data = useData();
  const [revealed, setRevealed] = useState(false);
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null);
  // The step this question was on when the session started, before answering changes it.
  const [step] = useState(() => (data.questions[id]?.review?.step ?? 0) + 1);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const answerRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (index > 0) headingRef.current?.focus();
  }, [index]);

  const question = getQuestion(id);
  if (!question) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <p className="text-sm font-medium text-muted">
        {t("title")} · {t("progress", { index: index + 1, total })} · {t("step", { step })}
      </p>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1.5 w-8 rounded-full ${i < index ? "bg-ink" : i === index ? "bg-unknown" : "bg-line"}`} />
        ))}
      </div>
      <h1 ref={headingRef} tabIndex={-1} className="mt-6 text-2xl font-bold sm:text-3xl">
        <InlineText text={text(question.prompt)} />
      </h1>
      <CodeBlock source={question.code.source} language={question.code.language} label={tc("codeLabel")} className="mt-6" />

      {!revealed ? (
        <button
          type="button"
          onClick={() => {
            setRevealed(true);
            requestAnimationFrame(() => answerRef.current?.focus());
          }}
          className={`${buttonPrimary} mt-8 px-7`}
        >
          {tq("showAnswer")}
        </button>
      ) : (
        <div className="mt-8">
          <h2 ref={answerRef} tabIndex={-1} className="sr-only">
            {tq("showAnswer")}
          </h2>
          <AnswerPanel question={question} />
          <section aria-labelledby="review-check" className="mt-10 border-t border-line pt-8">
            <SelfCheck
              headingId="review-check"
              pressed={answered}
              outcome={outcome}
              onMark={(status) => {
                if (answered) return; // One answer per question per session.
                setOutcome(markQuestion(id, status));
                onAnswered(status);
              }}
            />
            {answered ? (
              <button type="button" onClick={onNext} className={`${buttonPrimary} mt-2`}>
                {index + 1 < total ? t("nextQuestion") : t("finish")}
              </button>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}

function Upcoming() {
  const t = useTranslations("review");
  const locale = useLocale();
  const text = useLocalized();
  const data = useData();
  const upcoming = upcomingReviews(data, today(), ORDER);
  if (upcoming.length === 0) return null;
  return (
    <section aria-labelledby="upcoming-title" className="mt-10">
      <h2 id="upcoming-title" className="text-lg font-bold">
        {t("upcomingTitle")}
      </h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {upcoming.map((u) => {
          const q = getQuestion(u.id);
          if (!q) return null;
          return (
            <li key={u.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
              <Link href={`/questions/${q.id}`} className="min-w-0 underline-offset-4 hover:underline">
                <InlineText text={text(q.prompt)} />
              </Link>
              <span className="shrink-0 text-sm text-muted">{t("upcomingItem", { date: formatDay(locale, u.dueOn) })}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Empty() {
  const t = useTranslations("review");
  const locale = useLocale();
  const data = useData();
  const next = upcomingReviews(data, today(), ORDER)[0];
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-3xl font-bold sm:text-4xl">{t("title")}</h1>
      <p className="mt-4 text-lg text-muted">{t("intro")}</p>
      <div className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-bold">{t("emptyTitle")}</h2>
        <p className="mt-2 text-muted">{next ? t("emptyNext", { date: formatDay(locale, next.dueOn) }) : t("emptyNever")}</p>
        <Link href="/" className={`${buttonPrimary} mt-5`}>
          {t("emptyAction")}
        </Link>
      </div>
      <Upcoming />
    </div>
  );
}

function Done({ known, total }: { known: number; total: number }) {
  const t = useTranslations("review");
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold sm:text-4xl">
        {t("doneTitle")}
      </h1>
      <p className="mt-4 text-lg">{t("doneBody", { known, total })}</p>
      <Link href="/" className={`${linkSecondary} mt-6 inline-block`}>
        {t("emptyAction")}
      </Link>
      <Upcoming />
    </div>
  );
}
