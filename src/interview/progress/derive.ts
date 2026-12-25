import { getQuestion, itemsForTopic, questions, studyRoute, type StudyItem, type TopicId } from "../content";
import type { MockResult, ProgressState } from "./store";

export type ItemStatus = "new" | "review" | "done";

export function itemStatus(item: Pick<StudyItem, "kind" | "id">, state: ProgressState): ItemStatus {
  if (item.kind === "question") {
    const p = state.questions[item.id];
    return !p ? "new" : p.status === "known" ? "done" : "review";
  }
  const p = state.challenges[item.id];
  return !p ? "new" : p.passed ? "done" : "review";
}

export interface TopicProgress {
  done: number;
  total: number;
  started: boolean;
}

export function topicProgress(topic: TopicId, state: ProgressState): TopicProgress {
  const items = itemsForTopic(topic);
  const statuses = items.map((i) => itemStatus(i, state));
  return {
    done: statuses.filter((s) => s === "done").length,
    total: items.length,
    started: statuses.some((s) => s !== "new"),
  };
}

/** The first step on the route that is not done yet: new steps before ones to review. */
export function nextItem(state: ProgressState): StudyItem | null {
  return (
    studyRoute.find((i) => itemStatus(i, state) === "new") ??
    studyRoute.find((i) => itemStatus(i, state) === "review") ??
    null
  );
}

/** Topics with at least one "did not know" or unanswered question, weakest first. */
export function weakTopics(result: MockResult): { topic: TopicId; missed: number; asked: number }[] {
  const byTopic = new Map<TopicId, { missed: number; asked: number }>();
  for (const { questionId, answer } of result.answers) {
    const q = getQuestion(questionId);
    if (!q) continue;
    const entry = byTopic.get(q.topic) ?? { missed: 0, asked: 0 };
    entry.asked += 1;
    if (answer !== "known") entry.missed += 1;
    byTopic.set(q.topic, entry);
  }
  return [...byTopic.entries()]
    .filter(([, v]) => v.missed > 0)
    .map(([topic, v]) => ({ topic, ...v }))
    .sort((a, b) => b.missed / b.asked - a.missed / a.asked || b.missed - a.missed);
}

/**
 * Questions for a mock interview: the ones you did not know first, then new ones, then known
 * ones, shuffled within each group. `random` is injectable for tests.
 */
export function pickMockQuestions(state: ProgressState, count: number, random: () => number = Math.random): string[] {
  const shuffle = <T,>(list: T[]) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const groups: Record<ItemStatus, string[]> = { review: [], new: [], done: [] };
  for (const q of questions) groups[itemStatus({ kind: "question", id: q.id }, state)].push(q.id);
  return [...shuffle(groups.review), ...shuffle(groups.new), ...shuffle(groups.done)].slice(0, count);
}
