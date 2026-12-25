"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { getDictionary } from "../i18n";
import { progressStore, useProgress, type QuestionStatus } from "../progress/store";

interface Props {
  questionId: string;
  /** The answer, rendered on the server and kept hidden until the learner asks for it. */
  answer: React.ReactNode;
  next: { href: string; label: string };
  backHref: string;
}

/** "Show answer", then "I knew it" / "I did not know it". */
export function QuestionPractice({ questionId, answer, next, backHref }: Props) {
  const t = getDictionary();
  const progress = useProgress();
  const [revealed, setRevealed] = useState(false);
  const [justSaved, setJustSaved] = useState<QuestionStatus | null>(null);
  const answerHeading = useRef<HTMLHeadingElement>(null);
  const saved = progress.questions[questionId]?.status ?? null;

  function reveal() {
    setRevealed(true);
    // Move focus to the answer so keyboard and screen reader users land on it.
    requestAnimationFrame(() => answerHeading.current?.focus());
  }

  function mark(status: QuestionStatus) {
    progressStore.markQuestion(questionId, status);
    setJustSaved(status);
  }

  return (
    <div>
      {!revealed ? (
        <button
          type="button"
          onClick={reveal}
          className="inline-flex min-h-12 items-center rounded-full bg-accent px-7 font-semibold text-accent-ink transition-transform hover:-translate-y-0.5"
        >
          {t.question.showAnswer}
        </button>
      ) : null}

      <div hidden={!revealed}>
        <h2 ref={answerHeading} tabIndex={-1} className="sr-only">
          {t.question.showAnswer}
        </h2>
        {answer}

        <section aria-labelledby="self-check" className="mt-10 border-t border-line pt-8">
          <h2 id="self-check" className="text-lg font-bold">
            {t.question.selfCheck}
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => mark("known")}
              aria-pressed={saved === "known"}
              className={`inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-6 font-semibold transition-colors ${
                saved === "known" ? "border-known bg-known text-surface" : "border-known text-known hover:bg-known-soft"
              }`}
            >
              {t.question.knew}
            </button>
            <button
              type="button"
              onClick={() => mark("unknown")}
              aria-pressed={saved === "unknown"}
              className={`inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-6 font-semibold transition-colors ${
                saved === "unknown" ? "border-unknown bg-unknown text-surface" : "border-unknown text-unknown hover:bg-unknown-soft"
              }`}
            >
              {t.question.didNotKnow}
            </button>
          </div>
          <p role="status" className="mt-4 min-h-7 text-muted">
            {justSaved === "known" ? t.question.savedKnown : justSaved === "unknown" ? t.question.savedUnknown : ""}
          </p>
          {saved ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href={next.href} className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-accent-ink">
                {next.label}
              </Link>
              <Link href={backHref} className="font-medium underline decoration-line decoration-2 underline-offset-[6px] hover:decoration-ink">
                {t.question.backToStation}
              </Link>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
