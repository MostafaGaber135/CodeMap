// Everything CodeMap saves, in one versioned document. One storage layer (store.ts) reads and
// writes it, so a later account can sync this same document. Every record carries `updatedAt`,
// which is what a sync (and import, see transfer.ts) uses to keep the newer copy.
//
// Reading is defensive: damaged, old or hand-edited data never breaks a page. Unknown or broken
// entries are dropped and the rest is kept.

import type { Level } from "../content/types";

export const DATA_KEY = "codemap.data";
export const DATA_VERSION = 2;
/** The prototype's key (version 1). Read once and migrated. */
export const LEGACY_PROGRESS_KEY = "codemap.progress.v1";
export const LEGACY_THEME_KEY = "codemap.theme";

export const LIMITS = {
  noteLength: 5_000,
  codeLength: 20_000,
  mocks: 50,
  importBytes: 2_000_000,
} as const;

export type QuestionStatus = "known" | "unknown";
export type MockAnswer = QuestionStatus | "skipped";

/** Review steps: after a miss the question returns in 1 day, then 3, then 7. */
export type ReviewStep = 0 | 1 | 2;

export interface QuestionRecord {
  status: QuestionStatus;
  updatedAt: string;
  /** Present while the question is still being reviewed. `dueOn` is a local date: 2026-12-26. */
  review?: { step: ReviewStep; dueOn: string };
}

export interface ChallengeRecord {
  passed: boolean;
  /** The learner's latest code, so it is still there next visit. */
  code?: string;
  updatedAt: string;
}

/** Key: "question:<id>" or "challenge:<id>". An empty text is a cleared note, kept for syncing. */
export interface NoteRecord {
  text: string;
  updatedAt: string;
}

export interface MockConfig {
  topic: string | null;
  level: Level | null;
  count: number;
}

export interface MockRecord {
  id: string;
  finishedAt: string;
  durationSeconds: number;
  config: MockConfig;
  answers: { questionId: string; answer: MockAnswer }[];
}

/** An interview in progress. The clock is wall time, so it keeps running while the page is closed. */
export interface MockSession {
  id: string;
  startedAt: string;
  endsAt: string;
  config: MockConfig;
  questionIds: string[];
  index: number;
  revealed: boolean;
  answers: Record<string, MockAnswer>;
  updatedAt: string;
}

export interface Prefs {
  theme?: "light" | "dark";
  updatedAt?: string;
}

export interface AppData {
  version: typeof DATA_VERSION;
  questions: Record<string, QuestionRecord>;
  challenges: Record<string, ChallengeRecord>;
  notes: Record<string, NoteRecord>;
  mocks: MockRecord[];
  mockSession: MockSession | null;
  prefs: Prefs;
}

export function emptyData(): AppData {
  return { version: DATA_VERSION, questions: {}, challenges: {}, notes: {}, mocks: [], mockSession: null, prefs: {} };
}

// ---- Validation helpers ----------------------------------------------------------------------

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isTime = (v: unknown): v is string => typeof v === "string" && v.length <= 40 && !Number.isNaN(Date.parse(v));
const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isId = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 120;
const isStatus = (v: unknown): v is QuestionStatus => v === "known" || v === "unknown";
const isAnswer = (v: unknown): v is MockAnswer => v === "known" || v === "unknown" || v === "skipped";
const isLevel = (v: unknown): v is Level => v === "junior" || v === "mid";

function parseConfig(v: unknown): MockConfig | null {
  if (!isRecord(v)) return null;
  const count = typeof v.count === "number" && Number.isInteger(v.count) && v.count > 0 && v.count <= 100 ? v.count : null;
  if (count === null) return null;
  return {
    topic: isId(v.topic) ? v.topic : null,
    level: isLevel(v.level) ? v.level : null,
    count,
  };
}

function parseQuestion(v: unknown): QuestionRecord | null {
  if (!isRecord(v) || !isStatus(v.status) || !isTime(v.updatedAt)) return null;
  const record: QuestionRecord = { status: v.status, updatedAt: v.updatedAt };
  if (isRecord(v.review) && (v.review.step === 0 || v.review.step === 1 || v.review.step === 2) && isDay(v.review.dueOn)) {
    record.review = { step: v.review.step, dueOn: v.review.dueOn };
  }
  return record;
}

function parseMock(v: unknown): MockRecord | null {
  if (!isRecord(v) || !isTime(v.finishedAt) || typeof v.durationSeconds !== "number" || !Array.isArray(v.answers)) return null;
  const answers = v.answers
    .filter((a): a is { questionId: string; answer: MockAnswer } => isRecord(a) && isId(a.questionId) && isAnswer(a.answer))
    .map((a) => ({ questionId: a.questionId, answer: a.answer }));
  return {
    id: isId(v.id) ? v.id : `mock-${v.finishedAt}`,
    finishedAt: v.finishedAt,
    durationSeconds: Math.max(0, Math.round(v.durationSeconds)),
    config: parseConfig(v.config) ?? { topic: null, level: null, count: answers.length || 5 },
    answers,
  };
}

function parseSession(v: unknown): MockSession | null {
  if (!isRecord(v) || !isId(v.id) || !isTime(v.startedAt) || !isTime(v.endsAt) || !isTime(v.updatedAt)) return null;
  const config = parseConfig(v.config);
  if (!config || !Array.isArray(v.questionIds) || !v.questionIds.every(isId) || v.questionIds.length === 0) return null;
  const ids = v.questionIds as string[];
  const index = typeof v.index === "number" && Number.isInteger(v.index) ? Math.min(Math.max(v.index, 0), ids.length - 1) : 0;
  const answers: Record<string, MockAnswer> = {};
  if (isRecord(v.answers)) {
    for (const [id, a] of Object.entries(v.answers)) if (ids.includes(id) && isAnswer(a)) answers[id] = a;
  }
  return {
    id: v.id,
    startedAt: v.startedAt,
    endsAt: v.endsAt,
    config,
    questionIds: ids,
    index,
    revealed: v.revealed === true,
    answers,
    updatedAt: v.updatedAt,
  };
}

/** Turns any value into valid AppData. Never throws. */
export function sanitizeData(data: unknown): AppData {
  const state = emptyData();
  if (!isRecord(data)) return state;

  if (isRecord(data.questions)) {
    for (const [id, entry] of Object.entries(data.questions)) {
      const q = isId(id) ? parseQuestion(entry) : null;
      if (q) state.questions[id] = q;
    }
  }
  if (isRecord(data.challenges)) {
    for (const [id, entry] of Object.entries(data.challenges)) {
      if (isId(id) && isRecord(entry) && typeof entry.passed === "boolean" && isTime(entry.updatedAt)) {
        state.challenges[id] = {
          passed: entry.passed,
          updatedAt: entry.updatedAt,
          ...(typeof entry.code === "string" ? { code: entry.code.slice(0, LIMITS.codeLength) } : {}),
        };
      }
    }
  }
  if (isRecord(data.notes)) {
    for (const [key, entry] of Object.entries(data.notes)) {
      if (/^(question|challenge):[\w-]{1,100}$/.test(key) && isRecord(entry) && typeof entry.text === "string" && isTime(entry.updatedAt)) {
        state.notes[key] = { text: entry.text.slice(0, LIMITS.noteLength), updatedAt: entry.updatedAt };
      }
    }
  }
  if (Array.isArray(data.mocks)) {
    const seen = new Set<string>();
    for (const m of data.mocks) {
      const mock = parseMock(m);
      if (mock && !seen.has(mock.id)) {
        seen.add(mock.id);
        state.mocks.push(mock);
      }
    }
    state.mocks.sort((a, b) => a.finishedAt.localeCompare(b.finishedAt));
    state.mocks = state.mocks.slice(-LIMITS.mocks);
  }
  state.mockSession = parseSession(data.mockSession);
  if (isRecord(data.prefs)) {
    if (data.prefs.theme === "light" || data.prefs.theme === "dark") state.prefs.theme = data.prefs.theme;
    if (isTime(data.prefs.updatedAt)) state.prefs.updatedAt = data.prefs.updatedAt;
  }
  return state;
}

/** Parses the stored text. Unknown versions are read as far as possible, never thrown away blindly. */
export function parseData(raw: string | null): AppData {
  if (!raw) return emptyData();
  try {
    return sanitizeData(JSON.parse(raw));
  } catch {
    return emptyData();
  }
}

// ---- Migration from the prototype (version 1) ------------------------------------------------

/** The day after a date, as a local date string. */
function dayAfter(iso: string): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + 1);
  return toDay(d);
}

export function toDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Version 1 had questions, challenges and mocks. Questions you did not know enter the review. */
export function migrateV1(raw: string | null, theme: string | null): AppData {
  const state = emptyData();
  let v1: unknown = null;
  try {
    v1 = raw ? JSON.parse(raw) : null;
  } catch {
    v1 = null;
  }
  if (isRecord(v1) && v1.version === 1) {
    const migrated = sanitizeData({ questions: v1.questions, challenges: v1.challenges, mocks: v1.mocks });
    for (const q of Object.values(migrated.questions)) {
      if (q.status === "unknown") q.review = { step: 0, dueOn: dayAfter(q.updatedAt) };
    }
    Object.assign(state, migrated);
  }
  if (theme === "light" || theme === "dark") state.prefs = { theme };
  return state;
}
