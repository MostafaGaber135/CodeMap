import { describe, expect, it } from "vitest";
import { questions } from "../content";
import { emptyData } from "../storage/schema";
import { matchesFilter, type ContentFilter } from "./filter";
import { answer, answerCount, createSession, isExpired, pickQuestions, remainingSeconds, toResult, weakTopics } from "./mock";

const START = new Date("2026-12-25T10:00:00.000Z");
const at = (seconds: number) => new Date(START.getTime() + seconds * 1000);
const config = { topic: null, level: null, count: 5 };
const questionsMatching = (filter: ContentFilter) => questions.filter((q) => matchesFilter(q, filter));

describe("mock interview: choosing questions", () => {
  it("filters by topic and level", () => {
    expect(questionsMatching({ topic: null, level: null })).toHaveLength(questions.length);
    const state = questions.filter((q) => q.topic === "react-state");
    expect(state.length).toBeGreaterThan(1);
    expect(questionsMatching({ topic: "react-state", level: null })).toEqual(state);
    const mid = questionsMatching({ topic: null, level: "mid" });
    expect(mid.length).toBeGreaterThan(0);
    expect(mid.every((q) => q.level === "mid")).toBe(true);
    const stateMid = questionsMatching({ topic: "react-state", level: "mid" });
    expect(stateMid).toEqual(state.filter((q) => q.level === "mid"));
    expect(stateMid.length).toBeLessThan(state.length);
  });

  it("asks missed questions first, then new, then known", () => {
    const data = emptyData();
    data.questions = {
      "js-equality": { status: "known", updatedAt: START.toISOString() },
      "js-event-loop-order": { status: "unknown", updatedAt: START.toISOString() },
      "react-batched-updates": { status: "known", updatedAt: START.toISOString(), review: { step: 1, dueOn: "2026-12-28" } },
    };
    const picked = pickQuestions(data, questions, questions.length, () => 0.5);
    expect(new Set(picked).size).toBe(questions.length);
    expect(picked.slice(0, 2).sort()).toEqual(["js-event-loop-order", "react-batched-updates"]);
    expect(picked[picked.length - 1]).toBe("js-equality");
    expect(pickQuestions(data, questions, 3)).toHaveLength(3);
  });
});

describe("mock interview: timer and answers", () => {
  it("gives two minutes per question and counts down in wall time", () => {
    const s = createSession(config, ["a", "b", "c", "d", "e"], START, "s1");
    expect(remainingSeconds(s, START)).toBe(600);
    expect(remainingSeconds(s, at(125))).toBe(475);
    expect(isExpired(s, at(599))).toBe(false);
    expect(isExpired(s, at(600))).toBe(true);
    expect(remainingSeconds(s, at(4000))).toBe(0);
  });

  it("moves through the questions and ends after the last one", () => {
    let s = createSession(config, ["a", "b"], START, "s1");
    s = answer(s, "known", at(10))!;
    expect(s.index).toBe(1);
    expect(s.answers).toEqual({ a: "known" });
    expect(answer(s, "unknown", at(20))).toBeNull();
  });

  it("a result counts unanswered questions as skipped and never exceeds the time", () => {
    const s = createSession(config, ["a", "b", "c"], START, "s1");
    const r = toResult(s, { a: "known" }, at(9999));
    expect(r.durationSeconds).toBe(360);
    expect(r.answers).toEqual([
      { questionId: "a", answer: "known" },
      { questionId: "b", answer: "skipped" },
      { questionId: "c", answer: "skipped" },
    ]);
  });

  it("summarises weak topics, weakest first, and counts skipped questions apart", () => {
    const [typesA, typesB, typesC] = questions.filter((q) => q.topic === "types-equality").map((q) => q.id);
    const result = {
      answers: [
        { questionId: typesA, answer: "known" as const },
        { questionId: typesB, answer: "unknown" as const },
        { questionId: typesC, answer: "skipped" as const },
        { questionId: "js-closures-loop", answer: "unknown" as const },
        { questionId: "js-this-call-site", answer: "skipped" as const },
      ],
    };
    expect(weakTopics(result).map((w) => [w.topic.id, w.missed, w.asked])).toEqual([
      ["closures", 1, 1],
      ["types-equality", 1, 3],
    ]);
    expect((["known", "unknown", "skipped"] as const).map((value) => answerCount(result, value))).toEqual([1, 2, 2]);
  });
});
