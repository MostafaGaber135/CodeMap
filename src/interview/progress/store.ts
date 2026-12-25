"use client";

import { useSyncExternalStore } from "react";

// Learner progress, saved in this browser only (no accounts yet).
// One versioned key in localStorage. Reading is defensive: broken, old or tampered data never
// breaks the page; unknown entries are dropped and the rest is kept.

export const STORAGE_KEY = "codemap.progress.v1";
const MAX_MOCKS = 20;
const MAX_CODE_LENGTH = 20_000;

export type QuestionStatus = "known" | "unknown";
export type MockAnswer = QuestionStatus | "skipped";

export interface QuestionProgress {
  status: QuestionStatus;
  updatedAt: string;
}

export interface ChallengeProgress {
  passed: boolean;
  /** The learner's latest code, so it is still there next visit. */
  code?: string;
  updatedAt: string;
}

export interface MockResult {
  finishedAt: string;
  durationSeconds: number;
  answers: { questionId: string; answer: MockAnswer }[];
}

export interface ProgressState {
  version: 1;
  questions: Record<string, QuestionProgress>;
  challenges: Record<string, ChallengeProgress>;
  mocks: MockResult[];
}

export function emptyProgress(): ProgressState {
  return { version: 1, questions: {}, challenges: {}, mocks: [] };
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isDate = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));

/** Turns whatever is stored into a valid ProgressState. Never throws. */
export function parseProgress(raw: string | null): ProgressState {
  const state = emptyProgress();
  if (!raw) return state;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return state;
  }
  if (!isRecord(data) || data.version !== 1) return state;

  if (isRecord(data.questions)) {
    for (const [id, entry] of Object.entries(data.questions)) {
      if (isRecord(entry) && (entry.status === "known" || entry.status === "unknown") && isDate(entry.updatedAt)) {
        state.questions[id] = { status: entry.status, updatedAt: entry.updatedAt };
      }
    }
  }
  if (isRecord(data.challenges)) {
    for (const [id, entry] of Object.entries(data.challenges)) {
      if (isRecord(entry) && typeof entry.passed === "boolean" && isDate(entry.updatedAt)) {
        state.challenges[id] = {
          passed: entry.passed,
          updatedAt: entry.updatedAt,
          ...(typeof entry.code === "string" ? { code: entry.code.slice(0, MAX_CODE_LENGTH) } : {}),
        };
      }
    }
  }
  if (Array.isArray(data.mocks)) {
    for (const mock of data.mocks) {
      if (
        isRecord(mock) &&
        isDate(mock.finishedAt) &&
        typeof mock.durationSeconds === "number" &&
        Array.isArray(mock.answers)
      ) {
        const answers = mock.answers.filter(
          (a): a is MockResult["answers"][number] =>
            isRecord(a) &&
            typeof a.questionId === "string" &&
            (a.answer === "known" || a.answer === "unknown" || a.answer === "skipped")
        );
        state.mocks.push({ finishedAt: mock.finishedAt, durationSeconds: mock.durationSeconds, answers });
      }
    }
    state.mocks = state.mocks.slice(-MAX_MOCKS);
  }
  return state;
}

// ---- Store -----------------------------------------------------------------------------------

function getStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null; // Storage disabled by the browser.
  }
}

const SERVER_SNAPSHOT = emptyProgress();
let current: ProgressState | null = null;
const listeners = new Set<() => void>();

function read(): ProgressState {
  if (current) return current;
  const storage = getStorage();
  let raw: string | null = null;
  try {
    raw = storage?.getItem(STORAGE_KEY) ?? null;
  } catch {
    raw = null;
  }
  current = parseProgress(raw);
  return current;
}

function write(next: ProgressState): void {
  current = next;
  try {
    getStorage()?.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Full or blocked storage: progress still works for this visit.
  }
  listeners.forEach((l) => l());
}

function update(change: (draft: ProgressState) => ProgressState): void {
  write(change(read()));
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  current = null; // Another tab changed it: read again.
  listeners.forEach((l) => l());
}

export const progressStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot: read,
  getServerSnapshot: () => SERVER_SNAPSHOT,

  markQuestion(id: string, status: QuestionStatus) {
    update((s) => ({ ...s, questions: { ...s.questions, [id]: { status, updatedAt: new Date().toISOString() } } }));
  },
  saveChallengeCode(id: string, code: string) {
    update((s) => {
      const prev = s.challenges[id];
      return {
        ...s,
        challenges: {
          ...s.challenges,
          [id]: { passed: prev?.passed ?? false, code: code.slice(0, MAX_CODE_LENGTH), updatedAt: new Date().toISOString() },
        },
      };
    });
  },
  markChallenge(id: string, passed: boolean) {
    update((s) => {
      const prev = s.challenges[id];
      // Once passed, a later failing run does not take the station's progress away.
      return {
        ...s,
        challenges: {
          ...s.challenges,
          [id]: { ...prev, passed: passed || (prev?.passed ?? false), updatedAt: new Date().toISOString() },
        },
      };
    });
  },
  addMock(result: MockResult) {
    update((s) => ({ ...s, mocks: [...s.mocks, result].slice(-MAX_MOCKS) }));
  },
  reset() {
    write(emptyProgress());
  },
  /** Tests only: forget the cached copy so the next read comes from storage. */
  _resetCacheForTests() {
    current = null;
  },
};

export function useProgress(): ProgressState {
  return useSyncExternalStore(progressStore.subscribe, progressStore.getSnapshot, progressStore.getServerSnapshot);
}
