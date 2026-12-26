import { getQuestion, getTopic, itemsForTopic, studyRoute, topics, type ItemRef, type StudyItem, type Topic, type TopicId } from "../content";
import type { AppData } from "../storage/schema";
import { isStillLearning } from "./review";

export type ItemStatus = "new" | "review" | "done";

/** done: known and not scheduled again. review: missed, or still in the review steps. */
export function itemStatus({ kind, id }: ItemRef, data: AppData): ItemStatus {
  if (kind === "question") {
    const record = data.questions[id];
    if (!record) return "new";
    return isStillLearning(record) ? "review" : "done";
  }
  const record = data.challenges[id];
  if (!record) return "new";
  return record.passed ? "done" : "review";
}

export interface TopicProgress {
  done: number;
  total: number;
  /** At least one step was tried. */
  started: boolean;
  finished: boolean;
}

export function topicProgress(topic: TopicId, data: AppData): TopicProgress {
  const statuses = itemsForTopic(topic).map((item) => itemStatus(item, data));
  const done = statuses.filter((s) => s === "done").length;
  return {
    done,
    total: statuses.length,
    started: statuses.some((s) => s !== "new"),
    finished: statuses.length > 0 && done === statuses.length,
  };
}

export function hasAnyProgress(data: AppData): boolean {
  return Object.keys(data.questions).length + Object.keys(data.challenges).length > 0;
}

/** The first step on the route that is not done yet: new steps before ones to review. */
export function nextItem(data: AppData): StudyItem | null {
  return (
    studyRoute.find((item) => itemStatus(item, data) === "new") ??
    studyRoute.find((item) => itemStatus(item, data) === "review") ??
    null
  );
}

/**
 * What to do after finishing a step: a new one at the same station, else the next new one on the
 * route, else one to review. Steps after this one come before the ones the learner went past.
 */
export function nextStepAfter(finished: ItemRef, data: AppData): StudyItem | null {
  const index = studyRoute.findIndex(({ kind, id }) => kind === finished.kind && id === finished.id);
  const others = [...studyRoute.slice(index + 1), ...studyRoute.slice(0, index)];
  const fresh = others.filter((item) => itemStatus(item, data) === "new");
  return (
    fresh.find(({ topic }) => topic === studyRoute[index].topic) ??
    fresh[0] ??
    others.find((item) => itemStatus(item, data) === "review") ??
    null
  );
}

/** Topics with questions still to learn, most first; the same number in route order. */
export function topicsToImprove(data: AppData): { topic: Topic; count: number }[] {
  const counts = new Map<TopicId, number>();
  for (const [id, record] of Object.entries(data.questions)) {
    const question = getQuestion(id);
    if (question && isStillLearning(record)) counts.set(question.topic, (counts.get(question.topic) ?? 0) + 1);
  }
  const routeIndex = (id: TopicId) => topics.findIndex((t) => t.id === id);
  return [...counts.entries()]
    .sort(([topicA, a], [topicB, b]) => b - a || routeIndex(topicA) - routeIndex(topicB))
    .map(([id, count]) => ({ topic: getTopic(id), count }));
}
