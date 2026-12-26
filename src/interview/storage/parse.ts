// Reads saved data defensively: damaged, old or hand-edited data never breaks a page. Unknown or
// broken entries are dropped and the rest is kept.

import type { Level } from "../content";
import { addDays, toDay } from "../logic/days";
import {
  emptyData,
  LIMITS,
  parseNoteKey,
  type AppData,
  type ChallengeRecord,
  type MockAnswer,
  type MockConfig,
  type MockRecord,
  type MockSession,
  type NoteRecord,
  type Prefs,
  type QuestionRecord,
  type QuestionStatus,
} from "./schema";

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

function parseChallenge(v: unknown): ChallengeRecord | null {
  if (!isRecord(v) || typeof v.passed !== "boolean" || !isTime(v.updatedAt)) return null;
  const record: ChallengeRecord = { passed: v.passed, updatedAt: v.updatedAt };
  if (typeof v.code === "string") record.code = v.code.slice(0, LIMITS.codeLength);
  return record;
}

function parseNote(v: unknown): NoteRecord | null {
  if (!isRecord(v) || typeof v.text !== "string" || !isTime(v.updatedAt)) return null;
  return { text: v.text.slice(0, LIMITS.joinedNoteLength), updatedAt: v.updatedAt };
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

/** Mocks by finish time, without duplicates, and only the newest ones that fit the limit. */
function parseMocks(v: unknown): MockRecord[] {
  if (!Array.isArray(v)) return [];
  const byId = new Map<string, MockRecord>();
  for (const entry of v) {
    const mock = parseMock(entry);
    if (mock && !byId.has(mock.id)) byId.set(mock.id, mock);
  }
  return [...byId.values()].sort((a, b) => a.finishedAt.localeCompare(b.finishedAt)).slice(-LIMITS.mocks);
}

function parsePrefs(v: unknown): Prefs {
  const prefs: Prefs = {};
  if (!isRecord(v)) return prefs;
  if (v.theme === "light" || v.theme === "dark") prefs.theme = v.theme;
  if (isTime(v.updatedAt)) prefs.updatedAt = v.updatedAt;
  return prefs;
}

/** Keeps the entries whose key and value are valid. */
function parseEntries<T>(v: unknown, isKey: (key: string) => boolean, parse: (entry: unknown) => T | null): Record<string, T> {
  const entries: Record<string, T> = {};
  if (!isRecord(v)) return entries;
  for (const [key, value] of Object.entries(v)) {
    const entry = isKey(key) ? parse(value) : null;
    if (entry) entries[key] = entry;
  }
  return entries;
}

/** Turns any value into valid AppData. Never throws. */
export function sanitizeData(data: unknown): AppData {
  if (!isRecord(data)) return emptyData();
  return {
    ...emptyData(),
    questions: parseEntries(data.questions, isId, parseQuestion),
    challenges: parseEntries(data.challenges, isId, parseChallenge),
    notes: parseEntries(data.notes, (key) => parseNoteKey(key) !== null, parseNote),
    mocks: parseMocks(data.mocks),
    mockSession: parseSession(data.mockSession),
    prefs: parsePrefs(data.prefs),
  };
}

function parseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Parses the stored text. Unknown versions are read as far as possible, never thrown away blindly. */
export function parseData(raw: string | null): AppData {
  return sanitizeData(parseJson(raw));
}

/**
 * Migration from the prototype. Version 1 had questions, challenges and mocks, and a separate
 * theme. Questions you did not know enter the review.
 */
export function migrateV1(raw: string | null, theme: string | null): AppData {
  const v1 = parseJson(raw);
  const data = isRecord(v1) && v1.version === 1 ? sanitizeData({ questions: v1.questions, challenges: v1.challenges, mocks: v1.mocks }) : emptyData();
  for (const question of Object.values(data.questions)) {
    if (question.status === "unknown") question.review = { step: 0, dueOn: addDays(toDay(new Date(question.updatedAt)), 1) };
  }
  if (theme === "light" || theme === "dark") data.prefs = { theme };
  return data;
}
