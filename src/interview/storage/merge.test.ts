import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getChallenge } from "../content";
import { FakeStorageEvent, installFakeWindow, type FakeWindow } from "../testing/fake-window";
import { clearNote, finishMock, markChallenge, markQuestion, removeLearnerData, setNote, setTheme, startMock } from "./actions";
import { joinData, mergeData, stableJson } from "./merge";
import { DATA_KEY, emptyData, LIMITS, type AppData, type MockRecord } from "./schema";
import { dataStore } from "./store";

const T1 = "2026-12-20T10:00:00.000Z";
const T2 = "2026-12-24T10:00:00.000Z";
const NOTE = "question:js-equality";

const withNote = (text: string, updatedAt: string): AppData => ({ ...emptyData(), notes: { [NOTE]: { text, updatedAt } } });
const withCode = (code: string, updatedAt: string, passed = false): AppData => ({ ...emptyData(), challenges: { "js-once": { passed, code, updatedAt } } });
const mock = (id: string, finishedAt: string): MockRecord => ({ id, finishedAt, durationSeconds: 1, config: { topic: null, level: null, count: 1 }, answers: [] });

describe("merging two copies", () => {
  it("keeps the newer copy of each item", () => {
    const local = { ...emptyData(), questions: { a: { status: "known", updatedAt: T2 }, b: { status: "known", updatedAt: T1 } }, mocks: [mock("m1", T1)] } satisfies AppData;
    const incoming = { ...emptyData(), questions: { a: { status: "unknown", updatedAt: T1 }, b: { status: "unknown", updatedAt: T2 }, c: { status: "known", updatedAt: T1 } }, mocks: [mock("m1", T1), mock("m2", T2)] } satisfies AppData;
    const merged = mergeData(local, incoming);
    expect(Object.entries(merged.questions).map(([id, q]) => `${id} ${q.status}`)).toEqual(["a known", "b unknown", "c known"]);
    expect(merged.mocks.map((m) => m.id)).toEqual(["m1", "m2"]);
  });

  it("gives the same result in both directions, also for changes made at the same moment", () => {
    const pairs: [AppData, AppData][] = [
      [withNote("one", T1), withNote("two", T1)],
      [withCode("a", T1, true), withCode("b", T2)],
      [withCode("a", T1), withCode("b", T1, true)],
      [{ ...emptyData(), mocks: [mock("x", T1)] }, { ...emptyData(), mocks: [mock("y", T1)] }],
    ];
    for (const [a, b] of pairs) {
      expect(stableJson(mergeData(a, b))).toBe(stableJson(mergeData(b, a)));
      expect(stableJson(mergeData(mergeData(a, b), b))).toBe(stableJson(mergeData(a, b)));
    }
  });

  it("does not bring a cleared note back, and a solved challenge stays solved", () => {
    expect(mergeData(withNote("old", T1), withNote("", T2)).notes[NOTE].text).toBe("");
    expect(mergeData(withNote("", T2), withNote("old", T1)).notes[NOTE].text).toBe("");
    expect(mergeData(withCode("solved", T1, true), withCode("trying again", T2)).challenges["js-once"]).toEqual({ passed: true, code: "trying again", updatedAt: T2 });
  });
});

describe("the first time a browser and an account meet", () => {
  it("keeps both of two different notes, the newer first, whoever has it", () => {
    for (const joined of [joinData(withNote("phone", T1), withNote("laptop", T2)), joinData(withNote("laptop", T2), withNote("phone", T1))]) {
      expect(joined.notes[NOTE].text).toMatch(/^laptop[^]*phone$/);
      expect(joined.notes[NOTE].updatedAt > T2).toBe(true);
    }
  });

  it("does not repeat a note that is already there, and leaves a cleared one cleared", () => {
    expect(joinData(withNote("same", T1), withNote("same", T2)).notes[NOTE].text).toBe("same");
    const once = joinData(withNote("phone", T1), withNote("laptop", T2));
    expect(joinData(once, withNote("laptop", T2)).notes[NOTE]).toEqual(once.notes[NOTE]);
    expect(joinData(withNote("old", T1), withNote("", T2)).notes[NOTE].text).toBe("");
    expect(joinData(withNote("", T1), withNote("new", T2)).notes[NOTE].text).toBe("new");
  });

  it("keeps the other code as a comment, but never the untouched starting code", () => {
    const joined = joinData(withCode("const a = 1;", T1, true), withCode("const b = 2;\nb;", T2)).challenges["js-once"];
    expect(joined.passed).toBe(true);
    expect(joined.code).toMatch(/^const b = 2;\nb;\n\n\/\/ .*\n\/\/ const a = 1;$/);
    const starter = getChallenge("js-once")!.starter;
    expect(joinData(withCode("const a = 1;", T1), withCode(starter, T2)).challenges["js-once"].code).toBe("const a = 1;");
  });
});

describe("saving with several tabs and devices", () => {
  let win: FakeWindow;
  beforeEach(() => {
    win = installFakeWindow();
    dataStore._resetForTests();
  });
  afterEach(() => vi.restoreAllMocks());
  const saved = () => JSON.parse(localStorage.getItem(DATA_KEY)!) as AppData;

  it("a change keeps what another tab saved a moment ago, before its event arrives", () => {
    markQuestion("js-equality", "known");
    localStorage.setItem(DATA_KEY, JSON.stringify(mergeData(saved(), withNote("from the other tab", T1))));
    markChallenge("js-once", true);
    expect(saved().notes[NOTE].text).toBe("from the other tab");
    expect(saved().challenges["js-once"].passed).toBe(true);
  });

  it("a change that another tab saved over at the same moment comes back", () => {
    const stop = dataStore.subscribe(() => {});
    setNote(NOTE, "mine");
    localStorage.setItem(DATA_KEY, JSON.stringify(withCode("other tab", T1)));
    win.dispatchEvent(new FakeStorageEvent(DATA_KEY));
    expect(saved().notes[NOTE].text).toBe("mine");
    expect(saved().challenges["js-once"].code).toBe("other tab");
    stop();
  });

  it("but data that was removed in another tab later stays removed", () => {
    vi.useFakeTimers();
    const stop = dataStore.subscribe(() => {});
    setNote(NOTE, "mine");
    vi.advanceTimersByTime(5_000);
    localStorage.setItem(DATA_KEY, JSON.stringify(emptyData()));
    win.dispatchEvent(new FakeStorageEvent(DATA_KEY));
    expect(saved().notes).toEqual({});
    expect(dataStore.getSnapshot().notes).toEqual({});
    stop();
    vi.useRealTimers();
  });

  it("a change wins over the copy it replaces, even when that came from a clock that is ahead", () => {
    const ahead = new Date("2027-01-01T00:00:00Z");
    setNote(NOTE, "ahead", ahead);
    clearNote(NOTE, new Date(T1));
    expect(mergeData(saved(), withNote("ahead", ahead.toISOString())).notes[NOTE].text).toBe("");
  });

  it("editing a long joined note does not cut off its end", () => {
    const long = "x".repeat(LIMITS.noteLength + 500);
    localStorage.setItem(DATA_KEY, JSON.stringify(withNote(long, T1)));
    setNote(NOTE, long.slice(1));
    expect(saved().notes[NOTE].text).toHaveLength(long.length - 1);
  });

  it("an interview that another tab has finished is not saved twice", () => {
    startMock({ topic: null, level: null, count: 1 }, ["js-equality"]);
    const before = localStorage.getItem(DATA_KEY)!;
    finishMock({ "js-equality": "known" });
    const finished = localStorage.getItem(DATA_KEY)!;
    localStorage.setItem(DATA_KEY, before);
    dataStore._resetForTests();
    dataStore.getSnapshot();
    localStorage.setItem(DATA_KEY, finished);
    finishMock({ "js-equality": "unknown" });
    expect(saved().mocks).toHaveLength(1);
    expect(saved().questions["js-equality"].status).toBe("known");
  });

  it("removing the learner's data keeps the theme", () => {
    setTheme("dark");
    setNote(NOTE, "mine");
    removeLearnerData();
    expect(saved()).toEqual({ ...emptyData(), prefs: saved().prefs });
    expect(saved().prefs.theme).toBe("dark");
  });
});
