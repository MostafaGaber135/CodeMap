// "Review today": spaced review with fixed steps.
//
//   "I did not know it"         -> comes back in 1 day (step 0). A miss at any step starts again.
//   "I knew it" when it is due  -> step 0 -> in 3 days, step 1 -> in 7 days, step 2 -> learned.
//   "I knew it" before it is due -> nothing moves: it still comes back on its day.
//   "I knew it" with no review   -> known, nothing scheduled.

import { questions } from "../content";
import type { AppData, QuestionRecord, QuestionStatus, ReviewStep } from "../storage/schema";
import { addDays } from "./days";

const REVIEW_INTERVALS = [1, 3, 7] as const;

export type ReviewOutcome =
  | { kind: "known" }
  | { kind: "scheduled"; days: number }
  | { kind: "learned" }
  | { kind: "missed" }
  | { kind: "unchanged" };

/** Missed, or known but still in the review steps. */
export function isStillLearning(record: QuestionRecord | undefined): boolean {
  return !!record && (record.status === "unknown" || !!record.review);
}

export function isDue(record: QuestionRecord | undefined, on: string): boolean {
  return !!record?.review && record.review.dueOn <= on;
}

/** The new record after an answer, and what to tell the learner. Pure. */
export function answerQuestion(
  record: QuestionRecord | undefined,
  status: QuestionStatus,
  on: string,
  updatedAt: string
): { record: QuestionRecord; outcome: ReviewOutcome } {
  if (status === "unknown") {
    return {
      record: { status, updatedAt, review: { step: 0, dueOn: addDays(on, REVIEW_INTERVALS[0]) } },
      outcome: { kind: "missed" },
    };
  }
  const review = record?.review;
  if (!review) return { record: { status, updatedAt }, outcome: { kind: "known" } };
  if (review.dueOn > on) return { record: { status, updatedAt, review }, outcome: { kind: "unchanged" } };
  const nextStep = review.step + 1;
  if (nextStep >= REVIEW_INTERVALS.length) return { record: { status, updatedAt }, outcome: { kind: "learned" } };
  const days = REVIEW_INTERVALS[nextStep];
  return {
    record: { status, updatedAt, review: { step: nextStep as ReviewStep, dueOn: addDays(on, days) } },
    outcome: { kind: "scheduled", days },
  };
}

interface ScheduledReview {
  id: string;
  dueOn: string;
}

/** Every scheduled review, soonest first; on the same day, in route order. */
function scheduledReviews(data: AppData): ScheduledReview[] {
  return questions
    .flatMap(({ id }) => {
      const review = data.questions[id]?.review;
      return review ? [{ id, dueOn: review.dueOn }] : [];
    })
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn));
}

/** Question ids due on `on`, oldest due date first. */
export function dueQuestionIds(data: AppData, on: string): string[] {
  return scheduledReviews(data)
    .filter((review) => review.dueOn <= on)
    .map((review) => review.id);
}

/** Scheduled reviews after `on`, soonest first. */
export function upcomingReviews(data: AppData, on: string): ScheduledReview[] {
  return scheduledReviews(data).filter((review) => review.dueOn > on);
}
