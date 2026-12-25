// "Review today": spaced review with fixed steps.
//
//   "I did not know it"         -> comes back in 1 day (step 0). A miss at any step starts again.
//   "I knew it" when it is due  -> step 0 -> in 3 days, step 1 -> in 7 days, step 2 -> learned.
//   "I knew it" before it is due -> nothing moves: it still comes back on its day.
//   "I knew it" with no review   -> known, nothing scheduled.
//
// Days are local calendar dates ("2026-12-26"), so a miss at 23:00 is due the next morning.

import { toDay, type AppData, type QuestionRecord, type QuestionStatus, type ReviewStep } from "../storage/schema";

const REVIEW_INTERVALS = [1, 3, 7] as const;

export function today(now: Date = new Date()): string {
  return toDay(now);
}

export function addDays(day: string, days: number): string {
  const [y, m, d] = day.split("-").map(Number);
  // Noon avoids daylight-saving edges.
  const date = new Date(y, m - 1, d, 12);
  date.setDate(date.getDate() + days);
  return toDay(date);
}

export function isDue(record: QuestionRecord | undefined, on: string): boolean {
  return !!record?.review && record.review.dueOn <= on;
}

export type ReviewOutcome =
  | { kind: "known" }
  | { kind: "scheduled"; days: number }
  | { kind: "learned" }
  | { kind: "missed" }
  | { kind: "unchanged" };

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

/** Question ids due on `on`, oldest due date first, then in the given order. */
export function dueQuestionIds(data: AppData, on: string, order: string[]): string[] {
  return order
    .filter((id) => isDue(data.questions[id], on))
    .sort((a, b) => data.questions[a].review!.dueOn.localeCompare(data.questions[b].review!.dueOn));
}

/** Scheduled reviews after today, soonest first. */
export function upcomingReviews(data: AppData, on: string, order: string[]): { id: string; dueOn: string; step: ReviewStep }[] {
  return order
    .map((id) => ({ id, review: data.questions[id]?.review }))
    .filter((x): x is { id: string; review: NonNullable<QuestionRecord["review"]> } => !!x.review && x.review.dueOn > on)
    .map((x) => ({ id: x.id, dueOn: x.review.dueOn, step: x.review.step }))
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn));
}
