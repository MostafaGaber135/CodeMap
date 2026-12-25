import { challenges } from "./challenges";
import { questions } from "./questions";
import { topics, tracks } from "./topics";
import type { Challenge, Question, Topic, TopicId, TrackId } from "./types";
import { assertValidContent } from "./validate";
import { basePath } from "../i18n";

// Runs whenever this module loads, including while `next build` renders the pages,
// so invalid content stops the build with a list of problems.
assertValidContent({ tracks, topics, questions, challenges });

export { challenges, questions, topics, tracks };
export type * from "./types";

/** A step on a station: a question or a challenge, in study order. */
export type StudyItem =
  | { kind: "question"; id: string; topic: TopicId }
  | { kind: "challenge"; id: string; topic: TopicId };

export function getTopic(id: string): Topic | undefined {
  return topics.find((t) => t.id === id);
}

export function getQuestion(id: string): Question | undefined {
  return questions.find((q) => q.id === id);
}

export function getChallenge(id: string): Challenge | undefined {
  return challenges.find((c) => c.id === id);
}

export function topicsOnTrack(track: TrackId): Topic[] {
  return topics.filter((t) => t.track === track);
}

/** Questions first, then challenges. */
export function itemsForTopic(topic: TopicId): StudyItem[] {
  return [
    ...questions.filter((q) => q.topic === topic).map((q) => ({ kind: "question" as const, id: q.id, topic })),
    ...challenges.filter((c) => c.topic === topic).map((c) => ({ kind: "challenge" as const, id: c.id, topic })),
  ];
}

/** Every item in route order: station by station. */
export const studyRoute: StudyItem[] = topics.flatMap((t) => itemsForTopic(t.id));

export function itemHref(item: Pick<StudyItem, "kind" | "id">): string {
  return `${basePath()}/${item.kind === "question" ? "questions" : "challenges"}/${item.id}`;
}

/** The step after this one on the route, or null after the last station. */
export function itemAfter(item: Pick<StudyItem, "kind" | "id">): StudyItem | null {
  const i = studyRoute.findIndex((s) => s.kind === item.kind && s.id === item.id);
  return i >= 0 && i + 1 < studyRoute.length ? studyRoute[i + 1] : null;
}
