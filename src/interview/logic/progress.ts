import { getQuestion, itemsForTopic, studyRoute, topics, type StudyItem, type TopicId } from "../content";
import type { AppData } from "../storage/schema";

export type ItemStatus = "new" | "review" | "done";

/** done: known and not scheduled again. review: missed, or still in the review steps. */
export function itemStatus(item: Pick<StudyItem, "kind" | "id">, data: AppData): ItemStatus {
  if (item.kind === "question") {
    const q = data.questions[item.id];
    if (!q) return "new";
    return q.status === "known" && !q.review ? "done" : "review";
  }
  const c = data.challenges[item.id];
  return !c ? "new" : c.passed ? "done" : "review";
}

export interface TopicProgress {
  done: number;
  total: number;
  started: boolean;
}

export function topicProgress(topic: TopicId, data: AppData): TopicProgress {
  const items = itemsForTopic(topic);
  const statuses = items.map((i) => itemStatus(i, data));
  return {
    done: statuses.filter((s) => s === "done").length,
    total: items.length,
    started: statuses.some((s) => s !== "new"),
  };
}

export function hasAnyProgress(data: AppData): boolean {
  return Object.keys(data.questions).length + Object.keys(data.challenges).length > 0;
}

/** The first step on the route that is not done yet: new steps before ones to review. */
export function nextItem(data: AppData): StudyItem | null {
  return (
    studyRoute.find((i) => itemStatus(i, data) === "new") ??
    studyRoute.find((i) => itemStatus(i, data) === "review") ??
    null
  );
}

/** Topics with questions still to learn (missed or in review), most first. */
export function weakTopicsNow(data: AppData): { topic: TopicId; count: number }[] {
  const counts = new Map<TopicId, number>();
  for (const [id, record] of Object.entries(data.questions)) {
    if (record.status !== "unknown" && !record.review) continue;
    const q = getQuestion(id);
    if (q) counts.set(q.topic, (counts.get(q.topic) ?? 0) + 1);
  }
  const order = topics.map((t) => t.id);
  return [...counts.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || order.indexOf(a.topic) - order.indexOf(b.topic));
}
