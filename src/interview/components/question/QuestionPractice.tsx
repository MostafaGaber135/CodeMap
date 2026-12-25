"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "../../i18n/navigation";
import { markQuestion } from "../../storage/actions";
import type { ReviewOutcome } from "../../logic/review";
import { useData } from "../../storage/store";
import { buttonPrimary, linkSecondary } from "../ui/styles";
import { SelfCheck } from "./SelfCheck";

interface Props {
  questionId: string;
  /** The answer, rendered on the server and kept hidden until the learner asks for it. */
  answer: React.ReactNode;
  next: { href: string; label: string };
  backHref: string;
}

/** "Show answer", then "I knew it" / "I did not know it". */
export function QuestionPractice({ questionId, answer, next, backHref }: Props) {
  const t = useTranslations("question");
  const data = useData();
  const [revealed, setRevealed] = useState(false);
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null);
  const answerHeading = useRef<HTMLHeadingElement>(null);
  const saved = data.questions[questionId]?.status ?? null;

  function reveal() {
    setRevealed(true);
    // Move focus to the answer so keyboard and screen reader users land on it.
    requestAnimationFrame(() => answerHeading.current?.focus());
  }

  return (
    <div>
      {!revealed ? (
        <button type="button" onClick={reveal} className={`${buttonPrimary} px-7`}>
          {t("showAnswer")}
        </button>
      ) : null}

      <div hidden={!revealed}>
        <h2 ref={answerHeading} tabIndex={-1} className="sr-only">
          {t("showAnswer")}
        </h2>
        {answer}

        <section aria-labelledby="self-check" className="mt-10 border-t border-line pt-8">
          <SelfCheck headingId="self-check" pressed={saved} outcome={outcome} onMark={(status) => setOutcome(markQuestion(questionId, status))} />
          {saved ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href={next.href} className={buttonPrimary}>
                {next.label}
              </Link>
              <Link href={backHref} className={linkSecondary}>
                {t("backToStation")}
              </Link>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
