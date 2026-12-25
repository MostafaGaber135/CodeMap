// Mock interview logic, pure and testable. The session is saved in the storage layer, and its
// clock is wall time (endsAt), so leaving and coming back keeps both the place and the time.

import type { Level, Question } from "../content/types";
import type { AppData, MockAnswer, MockConfig, MockRecord, MockSession } from "../storage/schema";

export const MOCK_COUNTS = [5, 10, 15] as const;
export const SECONDS_PER_QUESTION = 120;

export interface MockFilter {
  topic: string | null;
  level: Level | null;
}

export function questionsFor(filter: MockFilter, questions: Question[]): Question[] {
  return questions.filter((q) => (!filter.topic || q.topic === filter.topic) && (!filter.level || q.level === filter.level));
}

/**
 * Picks the interview questions: ones you did not know first, then new ones, then known ones,
 * shuffled within each group. `random` is injectable for tests.
 */
export function pickQuestions(data: AppData, pool: Question[], count: number, random: () => number = Math.random): string[] {
  const shuffle = <T,>(list: T[]) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const missed: string[] = [];
  const fresh: string[] = [];
  const known: string[] = [];
  for (const q of pool) {
    const r = data.questions[q.id];
    if (!r) fresh.push(q.id);
    else if (r.status === "unknown" || r.review) missed.push(q.id);
    else known.push(q.id);
  }
  return [...shuffle(missed), ...shuffle(fresh), ...shuffle(known)].slice(0, count);
}

export function createSession(config: MockConfig, questionIds: string[], now: Date, id: string): MockSession {
  const start = now.getTime();
  return {
    id,
    startedAt: now.toISOString(),
    endsAt: new Date(start + questionIds.length * SECONDS_PER_QUESTION * 1000).toISOString(),
    config: { ...config, count: questionIds.length },
    questionIds,
    index: 0,
    revealed: false,
    answers: {},
    updatedAt: now.toISOString(),
  };
}

function totalSeconds(session: MockSession): number {
  return Math.round((Date.parse(session.endsAt) - Date.parse(session.startedAt)) / 1000);
}

export function remainingSeconds(session: MockSession, now: Date): number {
  return Math.max(0, Math.ceil((Date.parse(session.endsAt) - now.getTime()) / 1000));
}

export function isExpired(session: MockSession, now: Date): boolean {
  return now.getTime() >= Date.parse(session.endsAt);
}

export function reveal(session: MockSession, now: Date): MockSession {
  return { ...session, revealed: true, updatedAt: now.toISOString() };
}

/** Records an answer and moves on. Returns null when that was the last question. */
export function answer(session: MockSession, value: MockAnswer, now: Date): MockSession | null {
  const id = session.questionIds[session.index];
  const answers = { ...session.answers, [id]: value };
  if (session.index + 1 >= session.questionIds.length) return null;
  return { ...session, answers, index: session.index + 1, revealed: false, updatedAt: now.toISOString() };
}

/** Turns a session (finished, stopped or timed out) into a result. Unanswered questions are skipped. */
export function toResult(session: MockSession, finalAnswers: Record<string, MockAnswer>, now: Date): MockRecord {
  const elapsed = Math.round((Math.min(now.getTime(), Date.parse(session.endsAt)) - Date.parse(session.startedAt)) / 1000);
  return {
    id: session.id,
    finishedAt: now.toISOString(),
    durationSeconds: Math.max(0, Math.min(totalSeconds(session), elapsed)),
    config: session.config,
    answers: session.questionIds.map((questionId) => ({ questionId, answer: finalAnswers[questionId] ?? "skipped" })),
  };
}

/** Topics with at least one missed or skipped question, weakest first. */
export function weakTopics(
  result: Pick<MockRecord, "answers">,
  topicOf: (questionId: string) => string | undefined
): { topic: string; missed: number; asked: number }[] {
  const byTopic = new Map<string, { missed: number; asked: number }>();
  for (const { questionId, answer: a } of result.answers) {
    const topic = topicOf(questionId);
    if (!topic) continue;
    const entry = byTopic.get(topic) ?? { missed: 0, asked: 0 };
    entry.asked += 1;
    if (a !== "known") entry.missed += 1;
    byTopic.set(topic, entry);
  }
  return [...byTopic.entries()]
    .filter(([, v]) => v.missed > 0)
    .map(([topic, v]) => ({ topic, ...v }))
    .sort((a, b) => b.missed / b.asked - a.missed / a.asked || b.missed - a.missed);
}
