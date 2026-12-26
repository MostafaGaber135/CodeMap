// Everything CodeMap saves, in one versioned document. One storage layer (store.ts) reads and
// writes it, and an account syncs this same document. Every record carries `updatedAt`, which
// merge.ts uses to keep the newer copy.

import type { ItemRef, Level } from "../content";

export const DATA_KEY = "codemap.data";
export const DATA_VERSION = 2;
/** The prototype's key (version 1). Read once and migrated. */
export const LEGACY_PROGRESS_KEY = "codemap.progress.v1";
export const LEGACY_THEME_KEY = "codemap.theme";

export const LIMITS = {
  noteLength: 5_000,
  /** Two notes that were joined on the first sign-in may be longer than one that is typed. */
  joinedNoteLength: 10_100,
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

/** An empty text is a cleared note, kept for syncing. */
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
  /** By noteKey(). */
  notes: Record<string, NoteRecord>;
  mocks: MockRecord[];
  mockSession: MockSession | null;
  prefs: Prefs;
}

export function emptyData(): AppData {
  return { version: DATA_VERSION, questions: {}, challenges: {}, notes: {}, mocks: [], mockSession: null, prefs: {} };
}

/** "question:<id>" or "challenge:<id>". */
export function noteKey({ kind, id }: ItemRef): string {
  return `${kind}:${id}`;
}

export function parseNoteKey(key: string): ItemRef | null {
  const match = /^(question|challenge):([\w-]{1,100})$/.exec(key);
  return match && { kind: match[1] as ItemRef["kind"], id: match[2] };
}
