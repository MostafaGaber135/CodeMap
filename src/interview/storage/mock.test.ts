import { beforeEach, describe, expect, it } from "vitest";
import { questions } from "../content";
import { answerMock, discardMock, finishMock, revealMockAnswer, startMock } from "./actions";
import { answer, createSession, isExpired, pickQuestions, questionsFor, remainingSeconds, toResult, weakTopics } from "../logic/mock";
import { DATA_KEY, emptyData } from "./schema";
import { dataStore } from "./store";
import { installFakeWindow } from "../testing/fake-window";

const START = new Date("2026-12-25T10:00:00.000Z");
const at = (seconds: number) => new Date(START.getTime() + seconds * 1000);
const config = { topic: null, level: null, count: 5 };

beforeEach(() => {
  installFakeWindow();
  dataStore._resetForTests();
});

describe("mock interview: choosing questions", () => {
  it("filters by topic and level", () => {
    expect(questionsFor({ topic: null, level: null }, questions)).toHaveLength(questions.length);
    const state = questions.filter((q) => q.topic === "react-state");
    expect(state.length).toBeGreaterThan(1);
    expect(questionsFor({ topic: "react-state", level: null }, questions)).toEqual(state);
    const mid = questionsFor({ topic: null, level: "mid" }, questions);
    expect(mid.length).toBeGreaterThan(0);
    expect(mid.every((q) => q.level === "mid")).toBe(true);
    const stateMid = questionsFor({ topic: "react-state", level: "mid" }, questions);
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

  it("summarises weak topics, weakest first", () => {
    const topicOf = (id: string) => ({ a: "t1", b: "t1", c: "t2", d: "t3" })[id];
    const weak = weakTopics(
      {
        answers: [
          { questionId: "a", answer: "known" },
          { questionId: "b", answer: "unknown" },
          { questionId: "c", answer: "skipped" },
          { questionId: "d", answer: "known" },
        ],
      },
      topicOf
    );
    expect(weak).toEqual([
      { topic: "t2", missed: 1, asked: 1 },
      { topic: "t1", missed: 1, asked: 2 },
    ]);
  });
});

describe("mock interview: leaving and coming back", () => {
  it("the running interview is saved, and a new page load continues where it was", () => {
    const ids = ["js-equality", "js-closures-loop", "js-this-call-site"];
    startMock({ topic: null, level: null, count: 3 }, ids, START);
    answerMock("known", at(30));
    revealMockAnswer(at(40));

    // A new page load: forget the in-memory copy and read from storage.
    dataStore._resetForTests();
    const session = dataStore.getSnapshot().mockSession!;
    expect(session.questionIds).toEqual(ids);
    expect(session.index).toBe(1);
    expect(session.revealed).toBe(true);
    expect(session.answers).toEqual({ "js-equality": "known" });
    expect(remainingSeconds(session, at(100))).toBe(260);
  });

  it("finishing saves the result, applies the answers to the review, and clears the session", () => {
    startMock({ topic: null, level: null, count: 2 }, ["js-equality", "js-closures-loop"], START);
    answerMock("unknown", at(30));
    const result = answerMock("known", at(60));
    expect(result?.answers).toEqual([
      { questionId: "js-equality", answer: "unknown" },
      { questionId: "js-closures-loop", answer: "known" },
    ]);
    const saved = JSON.parse(localStorage.getItem(DATA_KEY)!);
    expect(saved.mockSession).toBeNull();
    expect(saved.mocks).toHaveLength(1);
    expect(saved.questions["js-equality"].review.step).toBe(0);
    expect(saved.questions["js-closures-loop"].status).toBe("known");
  });

  it("time running out while away finishes with what was answered", () => {
    startMock({ topic: null, level: null, count: 2 }, ["js-equality", "js-closures-loop"], START);
    answerMock("known", at(30));
    const result = finishMock(undefined, at(10_000));
    expect(result?.durationSeconds).toBe(240);
    expect(result?.answers[1]).toEqual({ questionId: "js-closures-loop", answer: "skipped" });
  });

  it("can be dropped", () => {
    startMock(config, ["js-equality"], START);
    discardMock();
    expect(dataStore.getSnapshot().mockSession).toBeNull();
    expect(dataStore.getSnapshot().mocks).toEqual([]);
  });
});
