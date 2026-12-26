import { challenges, questions, topics } from "../../src/interview/content";
import { emptyData, LIMITS, noteKey, type AppData, type MockRecord, type MockSession } from "../../src/interview/storage/schema";

/** The moment every test runs at, so dates and the interview clock never change. */
export const NOW = new Date(2026, 11, 26, 10, 0, 0);

const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

const LONG_NOTE = "لا تنسَ أن `useEffect` يعمل بعد الرسم، and that a cleanup runs before the next effect.\nسطر ثان: https://example.com/a/very/long/address/without/any/space/in/it/that/must/wrap\n\n".repeat(40);

function pastInterview(index: number, size: number): MockRecord {
  const asked = questions.slice(index, index + size);
  return {
    id: `mock-${index}`,
    finishedAt: daysAgo(30 - index),
    durationSeconds: 60 * size + index,
    config: { topic: null, level: null, count: size },
    answers: asked.map(({ id }, i) => ({ questionId: id, answer: i % 3 === 0 ? "known" : i % 3 === 1 ? "unknown" : "skipped" })),
  };
}

/** A learner who has used everything a lot: each list and message is at its longest. */
export function busyLearner(session: MockSession | null = null): AppData {
  const data = emptyData();
  questions.forEach(({ id }, i) => {
    if (i % 5 === 4) return;
    const missed = i % 3 === 0;
    data.questions[id] = {
      status: missed ? "unknown" : "known",
      updatedAt: daysAgo(4),
      ...(missed ? { review: { step: 1 as const, dueOn: i % 2 === 0 ? "2026-12-26" : "2026-12-30" } } : {}),
    };
  });
  challenges.forEach(({ id }, i) => {
    if (i % 2 === 0) data.challenges[id] = { passed: true, updatedAt: daysAgo(3) };
  });
  questions.slice(0, 8).forEach(({ id }, i) => {
    data.notes[noteKey({ kind: "question", id })] = { text: LONG_NOTE.slice(i, LIMITS.noteLength), updatedAt: daysAgo(i) };
  });
  data.mocks = Array.from({ length: 12 }, (_, i) => pastInterview(i, i % 4 === 3 ? 15 : 5));
  data.mockSession = session;
  return data;
}

/** A learner who finished everything. */
export function finishedLearner(): AppData {
  const data = emptyData();
  for (const { id } of questions) data.questions[id] = { status: "known", updatedAt: daysAgo(4) };
  for (const { id } of challenges) data.challenges[id] = { passed: true, updatedAt: daysAgo(3) };
  return data;
}

/** An interview with the most questions, `minutesAgo` minutes after it started. */
export function runningInterview(questionId: string, { revealed = false, minutesAgo = 1, index = 6 } = {}): MockSession {
  const started = NOW.getTime() - minutesAgo * 60_000;
  const others = questions.map((q) => q.id).filter((id) => id !== questionId);
  const questionIds = [...others.slice(0, index), questionId, ...others.slice(index, 14)];
  return {
    id: "mock-running",
    startedAt: new Date(started).toISOString(),
    endsAt: new Date(started + 30 * 60_000).toISOString(),
    config: { topic: null, level: null, count: 15 },
    questionIds,
    index,
    revealed,
    answers: Object.fromEntries(questionIds.slice(0, index).map((id, i) => [id, i % 2 === 0 ? "known" : "unknown"])),
    updatedAt: new Date(started).toISOString(),
  };
}

const longest = <T,>(list: readonly T[], length: (item: T) => number): T => list.reduce((best, item) => (length(item) > length(best) ? item : best));
const longestLine = (text: string) => Math.max(...text.split("\n").map((line) => line.length));

/** The real content that needs the most room, found again whenever the content changes. */
export function longestContent(locale: "ar" | "en") {
  return {
    prompt: longest(questions, (q) => q.prompt[locale].length).id,
    answer: longest(questions, (q) => q.answer.short[locale].length + q.answer.deep[locale].length + q.answer.mistake[locale].length).id,
    codeLine: longest(questions, (q) => longestLine(q.code.source)).id,
    codeBlock: longest(questions, (q) => q.code.source.split("\n").length).id,
    outputLine: longest(questions, (q) => longestLine(q.output)).id,
    challengePrompt: longest(challenges, (c) => c.prompt[locale].length).id,
    solution: longest(challenges, (c) => c.solution.split("\n").length).id,
    tests: longest(challenges, (c) => Math.max(...c.tests.map((test) => longestLine(test.code)))).id,
    expected: longest(challenges, (c) => Math.max(...c.tests.map((test) => JSON.stringify(test.expected ?? null).length))).id,
    hint: longest(challenges, (c) => c.hint[locale].length).id,
    topicTitle: longest(topics, (t) => t.title[locale].length).id,
    topicSummary: longest(topics, (t) => t.summary[locale].length).id,
  };
}
