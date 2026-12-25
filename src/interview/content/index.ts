import { challenges } from "./challenges";
import { courses } from "./courses";
import { questions } from "./questions";
import { topics, tracks } from "./topics";
import type { Challenge, Course, Locale, LocalizedText, Question, Topic, TopicId, TrackId } from "./types";
import { assertValidContent } from "./validate";

// Runs whenever this module loads, including while `next build` renders the pages,
// so invalid content stops the build with a list of problems.
assertValidContent({ tracks, topics, questions, challenges, courses });

export { challenges, courses, questions, topics, tracks };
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

/** Path without the language: pass it to the Link from i18n/navigation, which adds /ar or /en. */
export function itemHref(item: Pick<StudyItem, "kind" | "id">): string {
  return `/${item.kind === "question" ? "questions" : "challenges"}/${item.id}`;
}

export function coursesFor(track: TrackId): Course[] {
  return courses.filter((c) => c.track === track);
}

export function trackName(id: TrackId): string {
  return tracks.find((t) => t.id === id)?.name ?? id;
}

/** The text in a language, without the backticks that mark code. For titles and metadata. */
export function plain(text: LocalizedText, locale: Locale): string {
  return text[locale].replace(/`/g, "");
}

export function itemTitle(item: Pick<StudyItem, "kind" | "id">): LocalizedText | undefined {
  return item.kind === "question" ? getQuestion(item.id)?.prompt : getChallenge(item.id)?.title;
}

/** The step after this one on the route, or null after the last station. */
export function itemAfter(item: Pick<StudyItem, "kind" | "id">): StudyItem | null {
  const i = studyRoute.findIndex((s) => s.kind === item.kind && s.id === item.id);
  return i >= 0 && i + 1 < studyRoute.length ? studyRoute[i + 1] : null;
}
