import { beforeEach, describe, expect, it } from "vitest";
import { remainingSeconds } from "../logic/mock";
import { installFakeWindow } from "../testing/fake-window";
import { answerMock, discardMock, finishMock, revealMockAnswer, startMock } from "./actions";
import { DATA_KEY } from "./schema";
import { dataStore } from "./store";

const START = new Date("2026-12-25T10:00:00.000Z");
const at = (seconds: number) => new Date(START.getTime() + seconds * 1000);
const config = { topic: null, level: null, count: 5 };

beforeEach(() => {
  installFakeWindow();
  dataStore._resetForTests();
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
