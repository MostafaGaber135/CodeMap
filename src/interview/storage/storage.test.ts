import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearNote, importData, markChallenge, markQuestion, setNote, setTheme } from "./actions";
import { parseData } from "./parse";
import { DATA_KEY, DATA_VERSION, emptyData, LEGACY_PROGRESS_KEY, LEGACY_THEME_KEY, LIMITS, noteKey } from "./schema";
import { dataStore } from "./store";
import { FakeStorageEvent, installFakeWindow, type FakeWindow } from "../testing/fake-window";
import { exportText, mergeData, parseImport } from "./transfer";

let win: FakeWindow;

const T1 = "2026-12-20T10:00:00.000Z";
const T2 = "2026-12-24T10:00:00.000Z";
const NOW = new Date("2026-12-25T09:00:00");

beforeEach(() => {
  win = installFakeWindow();
  dataStore._resetForTests();
});
afterEach(() => vi.restoreAllMocks());

const saved = () => JSON.parse(localStorage.getItem(DATA_KEY) ?? "null");

describe("storage: reading damaged data never breaks", () => {
  it("starts empty with nothing saved, broken JSON, or the wrong shape", () => {
    for (const raw of [null, "{not json", '"text"', "[]", "42", JSON.stringify({ questions: "nope", notes: [1, 2] })]) {
      expect(parseData(raw)).toEqual(emptyData());
    }
  });

  it("keeps valid entries and drops broken ones", () => {
    const data = parseData(
      JSON.stringify({
        version: DATA_VERSION,
        questions: {
          good: { status: "unknown", updatedAt: T1, review: { step: 0, dueOn: "2026-12-21" } },
          badReview: { status: "known", updatedAt: T1, review: { step: 9, dueOn: "soon" } },
          badStatus: { status: "maybe", updatedAt: T1 },
          badDate: { status: "known", updatedAt: "yesterday" },
        },
        notes: {
          "question:good": { text: "x".repeat(LIMITS.noteLength + 50), updatedAt: T1 },
          "evil:<script>": { text: "no", updatedAt: T1 },
          "question:nodate": { text: "no" },
        },
        mocks: [{ id: "m1", finishedAt: T1, durationSeconds: 61.4, answers: [{ questionId: "q", answer: "known" }, { questionId: 3 }] }, "junk"],
        mockSession: { id: "s", startedAt: T1, endsAt: T2, updatedAt: T1, config: { topic: null, level: null, count: 2 }, questionIds: [] },
        prefs: { theme: "purple" },
      })
    );
    expect(Object.keys(data.questions)).toEqual(["good", "badReview"]);
    expect(data.questions.badReview.review).toBeUndefined();
    expect(Object.keys(data.notes)).toEqual(["question:good"]);
    expect(data.notes["question:good"].text).toHaveLength(LIMITS.noteLength);
    expect(data.mocks).toHaveLength(1);
    expect(data.mocks[0].answers).toEqual([{ questionId: "q", answer: "known" }]);
    expect(data.mocks[0].durationSeconds).toBe(61);
    expect(data.mockSession).toBeNull(); // no questions: not a usable session
    expect(data.prefs).toEqual({});
  });

  it("the store survives broken saved data and replaces it on the next save", () => {
    localStorage.setItem(DATA_KEY, "{broken");
    expect(dataStore.getSnapshot()).toEqual(emptyData());
    markQuestion("js-equality", "known", NOW);
    expect(saved().questions["js-equality"].status).toBe("known");
  });
});

describe("storage: migration from the prototype (version 1)", () => {
  it("moves progress and theme into the new document, and missed questions into the review", () => {
    localStorage.setItem(
      LEGACY_PROGRESS_KEY,
      JSON.stringify({
        version: 1,
        questions: { a: { status: "unknown", updatedAt: "2026-12-20T10:00:00.000Z" }, b: { status: "known", updatedAt: T1 } },
        challenges: { "js-once": { passed: true, code: "function once() {}", updatedAt: T1 } },
        mocks: [{ finishedAt: T1, durationSeconds: 30, answers: [{ questionId: "a", answer: "unknown" }] }],
      })
    );
    localStorage.setItem(LEGACY_THEME_KEY, "dark");
    const data = dataStore.getSnapshot();
    expect(data.questions.a.review?.step).toBe(0);
    expect(data.questions.a.review?.dueOn).toMatch(/^2026-12-2[01]$/); // the day after, in local time
    expect(data.questions.b.review).toBeUndefined();
    expect(data.challenges["js-once"].passed).toBe(true);
    expect(data.mocks).toHaveLength(1);
    expect(data.prefs.theme).toBe("dark");
    expect(saved().version).toBe(DATA_VERSION);
    expect(localStorage.getItem(LEGACY_PROGRESS_KEY)).toBeNull();
    expect(localStorage.getItem(LEGACY_THEME_KEY)).toBeNull();
  });
});

describe("storage: full or blocked storage", () => {
  it("keeps working from memory and reports that it could not save", () => {
    vi.spyOn(win.localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect(setNote(noteKey({ kind: "question", id: "js-equality" }), "remember NaN", NOW)).toBe(false);
    expect(dataStore.getStatus()).toBe("unavailable");
    expect(dataStore.getSnapshot().notes["question:js-equality"].text).toBe("remember NaN");
    expect(() => markQuestion("js-equality", "unknown", NOW)).not.toThrow();
    expect(dataStore.getSnapshot().questions["js-equality"].status).toBe("unknown");

    vi.restoreAllMocks();
    expect(setNote(noteKey({ kind: "question", id: "js-equality" }), "remember NaN", NOW)).toBe(true);
    expect(dataStore.getStatus()).toBe("ok");
  });

  it("works when localStorage itself throws on access", () => {
    Object.defineProperty(win, "localStorage", {
      get() {
        throw new DOMException("denied", "SecurityError");
      },
    });
    dataStore._resetForTests();
    expect(dataStore.getSnapshot()).toEqual(emptyData());
    expect(dataStore.getStatus()).toBe("unavailable");
    expect(() => markChallenge("js-once", true, NOW)).not.toThrow();
  });
});

describe("storage: other tabs", () => {
  it("reads again when another tab saves", () => {
    const listener = vi.fn();
    const unsubscribe = dataStore.subscribe(listener);
    expect(dataStore.getSnapshot().questions).toEqual({});
    localStorage.setItem(DATA_KEY, JSON.stringify({ ...emptyData(), questions: { x: { status: "known", updatedAt: T1 } } }));
    win.dispatchEvent(new FakeStorageEvent(DATA_KEY));
    expect(listener).toHaveBeenCalled();
    expect(dataStore.getSnapshot().questions.x.status).toBe("known");
    unsubscribe();
  });
});

describe("notes", () => {
  const key = noteKey({ kind: "challenge", id: "js-once" });

  it("saves plain text, trims it to the limit, and clears with undo", () => {
    setNote(key, "<b>not html</b>\nline two", NOW);
    expect(saved().notes[key].text).toBe("<b>not html</b>\nline two");

    const previous = clearNote(key, NOW);
    expect(previous).toBe("<b>not html</b>\nline two");
    expect(saved().notes[key].text).toBe(""); // kept as cleared, so a sync knows
    setNote(key, previous, NOW); // undo
    expect(saved().notes[key].text).toBe(previous);

    setNote(key, "y".repeat(LIMITS.noteLength + 10), NOW);
    expect(saved().notes[key].text).toHaveLength(LIMITS.noteLength);
  });

  it("keeps a separate note for each question and challenge", () => {
    setNote(noteKey({ kind: "question", id: "js-equality" }), "one", NOW);
    setNote(noteKey({ kind: "question", id: "js-closures-loop" }), "two", NOW);
    setNote(noteKey({ kind: "challenge", id: "js-equality" }), "three", NOW);
    expect(Object.values(saved().notes).map((n) => (n as { text: string }).text)).toEqual(["one", "two", "three"]);
  });
});

describe("export and import", () => {
  it("round-trips everything except an unfinished interview", () => {
    setNote(noteKey({ kind: "question", id: "js-equality" }), "note", NOW);
    markQuestion("js-equality", "unknown", NOW);
    setTheme("dark", NOW);
    const data = { ...dataStore.getSnapshot(), mockSession: null };
    const parsed = parseImport(exportText(dataStore.getSnapshot(), NOW));
    expect(parsed).toEqual({ ok: true, data });
  });

  it("rejects files that are not CodeMap exports, or too big", () => {
    expect(parseImport("not json")).toEqual({ ok: false, reason: "invalid" });
    expect(parseImport(JSON.stringify({ app: "other", version: 2, data: {} }))).toEqual({ ok: false, reason: "invalid" });
    expect(parseImport(JSON.stringify({ app: "codemap", version: 99, data: {} }))).toEqual({ ok: false, reason: "invalid" });
    expect(parseImport("x".repeat(LIMITS.importBytes + 1))).toEqual({ ok: false, reason: "too-big" });
  });

  it("merges by keeping the newer copy of each record", () => {
    const local = emptyData();
    local.questions = { a: { status: "known", updatedAt: T2 }, b: { status: "known", updatedAt: T1 } };
    local.notes = { "question:a": { text: "local", updatedAt: T1 } };
    local.mocks = [{ id: "m1", finishedAt: T1, durationSeconds: 10, config: { topic: null, level: null, count: 1 }, answers: [] }];
    const incoming = emptyData();
    incoming.questions = { a: { status: "unknown", updatedAt: T1 }, b: { status: "unknown", updatedAt: T2 }, c: { status: "known", updatedAt: T1 } };
    incoming.notes = { "question:a": { text: "incoming", updatedAt: T2 } };
    incoming.mocks = [local.mocks[0], { ...local.mocks[0], id: "m2", finishedAt: T2 }];
    const merged = mergeData(local, incoming);
    expect(merged.questions.a.status).toBe("known");
    expect(merged.questions.b.status).toBe("unknown");
    expect(merged.questions.c.status).toBe("known");
    expect(merged.notes["question:a"].text).toBe("incoming");
    expect(merged.mocks.map((m) => m.id)).toEqual(["m1", "m2"]);
  });

  it("import goes through the storage layer and is saved", () => {
    const file = exportText({ ...emptyData(), notes: { "question:js-equality": { text: "from file", updatedAt: T2 } } }, NOW);
    expect(importData(file).ok).toBe(true);
    expect(saved().notes["question:js-equality"].text).toBe("from file");
  });
});
