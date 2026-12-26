"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { today } from "../../logic/days";
import { dueQuestionIds } from "../../logic/review";
import type { QuestionStatus } from "../../storage/schema";
import { useData, useIsClient } from "../../storage/store";
import { PageColumn, PageTitle } from "../ui/Page";
import { ReviewCard } from "./ReviewCard";
import { NothingDue, ReviewDone } from "./ReviewEnd";

/** Today's due questions, one after another, then a short summary. */
export function ReviewSession() {
  const t = useTranslations("review");
  const isClient = useIsClient();
  const data = useData();
  // The list is fixed when the session starts: answering moves a question's date, and it must not
  // disappear from under the learner.
  const [queue, setQueue] = useState<string[] | null>(null);
  if (isClient && queue === null) setQueue(dueQuestionIds(data, today()));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuestionStatus>>({});

  if (!isClient || queue === null) {
    return (
      <PageColumn>
        <PageTitle>{t("title")}</PageTitle>
      </PageColumn>
    );
  }
  if (queue.length === 0) return <NothingDue />;
  if (index >= queue.length) {
    const known = Object.values(answers).filter((a) => a === "known").length;
    return <ReviewDone known={known} total={queue.length} />;
  }

  const id = queue[index];
  return (
    <ReviewCard
      key={id}
      id={id}
      index={index}
      total={queue.length}
      answered={answers[id] ?? null}
      onAnswered={(status) => setAnswers((a) => ({ ...a, [id]: status }))}
      onNext={() => setIndex((i) => i + 1)}
    />
  );
}
