// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { nextItem, pickMockQuestions, topicProgress, weakTopics } from "./derive";
import { emptyProgress, parseProgress, progressStore, STORAGE_KEY, type ProgressState } from "./store";
import { questions, studyRoute } from "../content";

beforeEach(() => {
  localStorage.clear();
  progressStore._resetCacheForTests();
});

describe("saved progress: reading", () => {
  it("starts empty when nothing is saved, or the data is not JSON", () => {
    expect(parseProgress(null)).toEqual(emptyProgress());
    expect(parseProgress("{not json")).toEqual(emptyProgress());
    expect(parseProgress('"a string"')).toEqual(emptyProgress());
  });

  it("ignores data from an unknown version", () => {
    expect(parseProgress(JSON.stringify({ version: 2, questions: { a: { status: "known", updatedAt: "2026-01-01" } } }))).toEqual(
      emptyProgress()
    );
  });

  it("keeps valid entries and drops broken ones", () => {
    const raw = JSON.stringify({
      version: 1,
      questions: {
        good: { status: "known", updatedAt: "2026-12-01T10:00:00.000Z" },
        badStatus: { status: "maybe", updatedAt: "2026-12-01T10:00:00.000Z" },
        badDate: { status: "known", updatedAt: "yesterday" },
        notObject: 5,
      },
      challenges: {
        ok: { passed: true, code: "function f() {}", updatedAt: "2026-12-01T10:00:00.000Z" },
        noPassed: { code: "x", updatedAt: "2026-12-01T10:00:00.000Z" },
      },
      mocks: [
        { finishedAt: "2026-12-01T10:00:00.000Z", durationSeconds: 30, answers: [{ questionId: "q", answer: "known" }, { questionId: 1 }] },
        "junk",
      ],
    });
    const state = parseProgress(raw);
    expect(Object.keys(state.questions)).toEqual(["good"]);
    expect(Object.keys(state.challenges)).toEqual(["ok"]);
    expect(state.mocks).toHaveLength(1);
    expect(state.mocks[0].answers).toEqual([{ questionId: "q", answer: "known" }]);
  });
});

describe("saved progress: writing", () => {
  it("saves to localStorage and survives a reload", () => {
    progressStore.markQuestion("js-equality", "known");
    progressStore.saveChallengeCode("js-once", "function once() {}");
    progressStore._resetCacheForTests(); // like opening the page again
    const state = progressStore.getSnapshot();
    expect(state.questions["js-equality"].status).toBe("known");
    expect(state.challenges["js-once"]).toMatchObject({ passed: false, code: "function once() {}" });
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).version).toBe(1);
  });

  it("returns the same snapshot object until something changes (needed by useSyncExternalStore)", () => {
    const a = progressStore.getSnapshot();
    expect(progressStore.getSnapshot()).toBe(a);
    progressStore.markQuestion("js-equality", "unknown");
    expect(progressStore.getSnapshot()).not.toBe(a);
  });

  it("tells subscribers about changes, including changes from another tab", () => {
    let calls = 0;
    const unsubscribe = progressStore.subscribe(() => calls++);
    progressStore.markQuestion("js-equality", "known");
    expect(calls).toBe(1);

    // Another tab writes; this tab gets a storage event and must read the new value.
    const other: ProgressState = { ...emptyProgress(), questions: { "js-this-call-site": { status: "unknown", updatedAt: new Date().toISOString() } } };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(other));
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    expect(calls).toBe(2);
    expect(progressStore.getSnapshot().questions["js-this-call-site"].status).toBe("unknown");
    unsubscribe();
  });

  it("a passed challenge stays passed after a later failing run", () => {
    progressStore.markChallenge("js-once", true);
    progressStore.markChallenge("js-once", false);
    expect(progressStore.getSnapshot().challenges["js-once"].passed).toBe(true);
  });

  it("keeps working when the browser refuses to store", () => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
    try {
      expect(() => progressStore.markQuestion("js-equality", "known")).not.toThrow();
      expect(progressStore.getSnapshot().questions["js-equality"].status).toBe("known");
    } finally {
      Storage.prototype.setItem = original;
    }
  });
});

describe("progress shown on the map", () => {
  it("counts known questions and passed challenges per station", () => {
    progressStore.markQuestion("js-closures-loop", "known");
    expect(topicProgress("closures", progressStore.getSnapshot())).toEqual({ done: 1, total: 2, started: true });
    progressStore.markChallenge("js-once", true);
    expect(topicProgress("closures", progressStore.getSnapshot())).toEqual({ done: 2, total: 2, started: true });
    expect(topicProgress("event-loop", progressStore.getSnapshot())).toEqual({ done: 0, total: 1, started: false });
  });

  it("suggests new steps before ones to review, and nothing when all is done", () => {
    expect(nextItem(emptyProgress())).toEqual(studyRoute[0]);
    progressStore.markQuestion(studyRoute[0].id, "unknown");
    expect(nextItem(progressStore.getSnapshot())).toEqual(studyRoute[1]);

    const all: ProgressState = emptyProgress();
    for (const item of studyRoute) {
      if (item.kind === "question") all.questions[item.id] = { status: "known", updatedAt: new Date().toISOString() };
      else all.challenges[item.id] = { passed: true, updatedAt: new Date().toISOString() };
    }
    expect(nextItem(all)).toBeNull();
  });

  it("puts questions you did not know first in a mock interview", () => {
    const state = emptyProgress();
    state.questions["js-event-loop-order"] = { status: "unknown", updatedAt: new Date().toISOString() };
    state.questions["js-equality"] = { status: "known", updatedAt: new Date().toISOString() };
    const picked = pickMockQuestions(state, 5, () => 0.5);
    expect(picked).toHaveLength(5);
    expect(new Set(picked).size).toBe(5);
    expect(picked[0]).toBe("js-event-loop-order");
    expect(picked).not.toContain("js-equality"); // 6 questions, 5 slots: the known one is left out
    expect(questions.map((q) => q.id)).toEqual(expect.arrayContaining(picked));
  });

  it("lists weak topics from a mock interview, weakest first", () => {
    const weak = weakTopics({
      finishedAt: new Date().toISOString(),
      durationSeconds: 120,
      answers: [
        { questionId: "js-equality", answer: "known" },
        { questionId: "js-event-loop-order", answer: "unknown" },
        { questionId: "react-effect-cleanup", answer: "skipped" },
      ],
    });
    expect(weak.map((w) => w.topic)).toEqual(["event-loop", "react-effects"]);
  });
});
