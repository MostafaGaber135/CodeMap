"use client";

import { answer, createSession, reveal, toResult } from "../logic/mock";
import { answerQuestion, type ReviewOutcome } from "../logic/review";
import { today } from "../logic/days";
import { emptyData, LIMITS, type MockAnswer, type MockConfig, type MockRecord, type QuestionStatus } from "./schema";
import { dataStore, replaceData, update } from "./store";
import { mergeData } from "./merge";
import { parseImport, type ImportResult } from "./transfer";

// Every change to saved data goes through these functions, which go through update().

/**
 * The time of a change. Always later than the record it replaces: that one may come from a device
 * whose clock is ahead, and the change made last must win.
 */
function stamp(now: Date, replaced?: { updatedAt: string }): string {
  const earliest = replaced ? Date.parse(replaced.updatedAt) + 1 : 0;
  return new Date(Math.max(now.getTime(), earliest)).toISOString();
}

export function markQuestion(id: string, status: QuestionStatus, now: Date = new Date()): ReviewOutcome {
  let outcome: ReviewOutcome = { kind: "known" };
  update((d) => {
    const result = answerQuestion(d.questions[id], status, today(now), stamp(now, d.questions[id]));
    outcome = result.outcome;
    return { ...d, questions: { ...d.questions, [id]: result.record } };
  });
  return outcome;
}

export function saveChallengeCode(id: string, code: string, now: Date = new Date()): boolean {
  return update((d) => {
    const prev = d.challenges[id];
    return {
      ...d,
      challenges: { ...d.challenges, [id]: { passed: prev?.passed ?? false, code: code.slice(0, LIMITS.codeLength), updatedAt: stamp(now, prev) } },
    };
  });
}

export function markChallenge(id: string, passed: boolean, now: Date = new Date()): void {
  update((d) => {
    const prev = d.challenges[id];
    // Once passed, a later failing run does not take the station's progress away.
    return {
      ...d,
      challenges: { ...d.challenges, [id]: { ...prev, passed: passed || (prev?.passed ?? false), updatedAt: stamp(now, prev) } },
    };
  });
}

/** Saves a note. Returns false when the browser refused to save it. */
export function setNote(key: string, text: string, now: Date = new Date()): boolean {
  return update((d) => {
    const prev = d.notes[key];
    // A joined note may already be longer than the limit. Editing it must not cut off its end.
    const limit = Math.max(LIMITS.noteLength, prev?.text.length ?? 0);
    return { ...d, notes: { ...d.notes, [key]: { text: text.slice(0, limit), updatedAt: stamp(now, prev) } } };
  });
}

/** Clears a note and returns its text, for undo. The empty record stays so a sync knows it was cleared. */
export function clearNote(key: string, now: Date = new Date()): string {
  const previous = dataStore.getSnapshot().notes[key]?.text ?? "";
  setNote(key, "", now);
  return previous;
}

export function startMock(config: MockConfig, questionIds: string[], now: Date = new Date()): void {
  const id = `mock-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  update((d) => ({ ...d, mockSession: createSession(config, questionIds, now, id) }));
}

export function revealMockAnswer(now: Date = new Date()): void {
  update((d) => (d.mockSession ? { ...d, mockSession: reveal(d.mockSession, now) } : d));
}

/**
 * Records an answer in the running interview. When it was the last question, the interview is
 * finished and its result returned.
 */
export function answerMock(value: MockAnswer, now: Date = new Date()): MockRecord | null {
  const session = dataStore.getSnapshot().mockSession;
  if (!session) return null;
  const next = answer(session, value, now);
  if (next) {
    update((d) => ({ ...d, mockSession: next }));
    return null;
  }
  const id = session.questionIds[session.index];
  return finishMock({ ...session.answers, [id]: value }, now);
}

/** Ends the running interview (finished, stopped or out of time) and saves its result. */
export function finishMock(finalAnswers?: Record<string, MockAnswer>, now: Date = new Date()): MockRecord | null {
  const session = dataStore.getSnapshot().mockSession;
  if (!session) return null;
  const result = toResult(session, finalAnswers ?? session.answers, now);
  update((d) => {
    // Another tab has already finished or replaced this interview.
    if (d.mockSession?.id !== session.id) return d;
    let questions = d.questions;
    for (const a of result.answers) {
      if (a.answer === "skipped") continue;
      questions = { ...questions, [a.questionId]: answerQuestion(questions[a.questionId], a.answer, today(now), stamp(now, questions[a.questionId])).record };
    }
    return { ...d, questions, mocks: [...d.mocks, result].slice(-LIMITS.mocks), mockSession: null };
  });
  return result;
}

export function discardMock(): void {
  update((d) => ({ ...d, mockSession: null }));
}

export function setTheme(theme: "light" | "dark", now: Date = new Date()): void {
  update((d) => ({ ...d, prefs: { theme, updatedAt: stamp(now) } }));
}

export function importData(text: string): ImportResult {
  const parsed = parseImport(text);
  if (!parsed.ok) return parsed;
  let merged = parsed.data;
  update((d) => {
    merged = mergeData(d, parsed.data);
    return merged;
  });
  return { ok: true, data: merged };
}

/** Removes everything the learner did from this browser. The theme stays. */
export function removeLearnerData(): void {
  replaceData((d) => ({ ...emptyData(), prefs: d.prefs }));
}
