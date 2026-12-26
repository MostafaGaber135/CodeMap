import { describe, expect, it } from "vitest";
import { questions } from "../content";
import { addDays } from "./days";
import { answerQuestion, dueQuestionIds, upcomingReviews } from "./review";
import { emptyData, type QuestionRecord } from "../storage/schema";

const T = "2026-12-25T10:00:00.000Z";

/** Answers in sequence, each on the given day, and returns every record and outcome. */
function play(steps: [day: string, status: "known" | "unknown"][]) {
  let record: QuestionRecord | undefined;
  return steps.map(([day, status]) => {
    const r = answerQuestion(record, status, day, T);
    record = r.record;
    return r;
  });
}

describe("review dates", () => {
  it("adds calendar days across month, year and leap-day edges", () => {
    expect(addDays("2026-12-25", 1)).toBe("2026-12-26");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-03-28", 3)).toBe("2026-03-31");
  });

  it("'I did not know it' comes back after 1 day, then 3, then 7, then leaves the review", () => {
    const [miss, first, second, third] = play([
      ["2026-12-25", "unknown"],
      ["2026-12-26", "known"],
      ["2026-12-29", "known"],
      ["2027-01-05", "known"],
    ]);
    expect(miss.record.review).toEqual({ step: 0, dueOn: "2026-12-26" });
    expect(miss.outcome).toEqual({ kind: "missed" });
    expect(first.record.review).toEqual({ step: 1, dueOn: "2026-12-29" });
    expect(first.outcome).toEqual({ kind: "scheduled", days: 3 });
    expect(second.record.review).toEqual({ step: 2, dueOn: "2027-01-05" });
    expect(second.outcome).toEqual({ kind: "scheduled", days: 7 });
    expect(third.record.review).toBeUndefined();
    expect(third.record.status).toBe("known");
    expect(third.outcome).toEqual({ kind: "learned" });
  });

  it("a miss at any step starts again from 1 day", () => {
    const steps = play([
      ["2026-12-25", "unknown"],
      ["2026-12-26", "known"],
      ["2026-12-29", "unknown"],
    ]);
    expect(steps[2].record.review).toEqual({ step: 0, dueOn: "2026-12-30" });
    expect(steps[2].record.status).toBe("unknown");
  });

  it("answering 'I knew it' before the day does not move the date", () => {
    const steps = play([
      ["2026-12-25", "unknown"],
      ["2026-12-25", "known"],
    ]);
    expect(steps[1].record.review).toEqual({ step: 0, dueOn: "2026-12-26" });
    expect(steps[1].outcome).toEqual({ kind: "unchanged" });
  });

  it("a review done late counts from the day it is done", () => {
    const steps = play([
      ["2026-12-25", "unknown"],
      ["2027-01-10", "known"],
    ]);
    expect(steps[1].record.review).toEqual({ step: 1, dueOn: "2027-01-13" });
  });

  it("'I knew it' on a new question schedules nothing", () => {
    const [r] = play([["2026-12-25", "known"]]);
    expect(r.record).toEqual({ status: "known", updatedAt: T });
    expect(r.outcome).toEqual({ kind: "known" });
  });

  it("is due on its day and after, never before", () => {
    const [missed, known] = questions.map((q) => q.id);
    const data = emptyData();
    data.questions[missed] = { status: "unknown", updatedAt: T, review: { step: 0, dueOn: "2026-12-26" } };
    data.questions[known] = { status: "known", updatedAt: T };
    expect(dueQuestionIds(data, "2026-12-25")).toEqual([]);
    expect(dueQuestionIds(data, "2026-12-26")).toEqual([missed]);
    expect(dueQuestionIds(data, "2027-02-01")).toEqual([missed]);
  });

  it("lists due questions oldest first, and upcoming ones soonest first", () => {
    const [a, b, c, d, e] = questions.map((q) => q.id);
    const data = emptyData();
    data.questions = {
      [a]: { status: "unknown", updatedAt: T, review: { step: 0, dueOn: "2026-12-25" } },
      [b]: { status: "known", updatedAt: T, review: { step: 1, dueOn: "2026-12-20" } },
      [c]: { status: "known", updatedAt: T, review: { step: 2, dueOn: "2027-01-02" } },
      [d]: { status: "unknown", updatedAt: T, review: { step: 0, dueOn: "2026-12-26" } },
      [e]: { status: "known", updatedAt: T },
    };
    expect(dueQuestionIds(data, "2026-12-25")).toEqual([b, a]);
    expect(upcomingReviews(data, "2026-12-25").map((u) => u.id)).toEqual([d, c]);
  });
});
