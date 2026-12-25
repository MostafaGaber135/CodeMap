"use client";

import { useTranslations } from "next-intl";
import type { ReviewOutcome } from "../../logic/review";
import type { QuestionStatus } from "../../storage/schema";

/** "I knew it" / "I did not know it", and a sentence saying what happens next. */
export function SelfCheck({
  pressed,
  onMark,
  outcome,
  headingId,
}: {
  pressed: QuestionStatus | null;
  onMark: (status: QuestionStatus) => void;
  outcome: ReviewOutcome | null;
  headingId: string;
}) {
  const t = useTranslations("question");
  return (
    <div>
      <h2 id={headingId} className="text-lg font-bold">
        {t("selfCheck")}
      </h2>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onMark("known")}
          aria-pressed={pressed === "known"}
          className={`inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-6 font-semibold transition-colors ${
            pressed === "known" ? "border-known bg-known text-surface" : "border-known text-known hover:bg-known-soft"
          }`}
        >
          {t("knew")}
        </button>
        <button
          type="button"
          onClick={() => onMark("unknown")}
          aria-pressed={pressed === "unknown"}
          className={`inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-6 font-semibold transition-colors ${
            pressed === "unknown" ? "border-unknown bg-unknown text-surface" : "border-unknown text-unknown hover:bg-unknown-soft"
          }`}
        >
          {t("didNotKnow")}
        </button>
      </div>
      <p role="status" className="mt-4 min-h-7 text-muted">
        {outcome ? outcomeText(outcome, t) : ""}
      </p>
    </div>
  );
}

function outcomeText(outcome: ReviewOutcome, t: ReturnType<typeof useTranslations<"question">>): string {
  switch (outcome.kind) {
    case "missed":
      return t("savedUnknown");
    case "scheduled":
      return t("savedNextReview", { days: outcome.days });
    case "learned":
      return t("savedLearned");
    default:
      return t("savedKnown");
  }
}
