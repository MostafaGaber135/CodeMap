"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { getQuestion } from "../../content";
import type { ReviewOutcome } from "../../logic/review";
import { markQuestion } from "../../storage/actions";
import type { QuestionStatus } from "../../storage/schema";
import { useData } from "../../storage/store";
import { AnswerPanel } from "../question/AnswerPanel";
import { QuestionPrompt } from "../question/QuestionPrompt";
import { SelfCheck } from "../question/SelfCheck";
import { useRevealAnswer } from "../question/use-reveal-answer";
import { PageColumn } from "../ui/Page";
import { buttonPrimary } from "../ui/styles";

interface Props {
  id: string;
  index: number;
  total: number;
  answered: QuestionStatus | null;
  onAnswered: (status: QuestionStatus) => void;
  onNext: () => void;
}

/** One due question: think, show the answer, say whether you knew it, go on. */
export function ReviewCard({ id, index, total, answered, onAnswered, onNext }: Props) {
  const t = useTranslations("review");
  const tq = useTranslations("question");
  const data = useData();
  const { revealed, reveal, answerHeading } = useRevealAnswer();
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null);
  // The step this question was on when the session started, before answering changes it.
  const [step] = useState(() => (data.questions[id]?.review?.step ?? 0) + 1);

  const question = getQuestion(id);
  if (!question) return null;

  function mark(status: QuestionStatus) {
    if (answered) return; // One answer per question per session.
    setOutcome(markQuestion(id, status));
    onAnswered(status);
  }

  return (
    <PageColumn>
      <p className="text-sm font-medium text-muted">
        {t("title")} · {t("progress", { index: index + 1, total })} · {t("step", { step })}
      </p>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1.5 w-8 rounded-full ${i < index ? "bg-ink" : i === index ? "bg-unknown" : "bg-line"}`} />
        ))}
      </div>
      <QuestionPrompt question={question} focus={index > 0} headingClassName="mt-6" />

      {!revealed ? (
        <button type="button" onClick={reveal} className={`${buttonPrimary} mt-8 px-7`}>
          {tq("showAnswer")}
        </button>
      ) : (
        <div className="mt-8">
          <h2 ref={answerHeading} tabIndex={-1} className="sr-only">
            {tq("showAnswer")}
          </h2>
          <AnswerPanel question={question} />
          <section aria-labelledby="review-check" className="mt-10 border-t border-line pt-8">
            <SelfCheck headingId="review-check" pressed={answered} outcome={outcome} onMark={mark} />
            {answered ? (
              <button type="button" onClick={onNext} className={`${buttonPrimary} mt-2`}>
                {index + 1 < total ? t("nextQuestion") : t("finish")}
              </button>
            ) : null}
          </section>
        </div>
      )}
    </PageColumn>
  );
}
