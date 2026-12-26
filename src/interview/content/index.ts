import { challenges } from "./challenges";
import { courses } from "./courses";
import { infoPageIds, infoPages, type InfoPageId } from "./pages";
import { questions } from "./questions";
import { topics, tracks } from "./topics";
import type { Challenge, Course, Level, Locale, LocalizedText, Question, Topic, TopicId, TrackId } from "./types";
import { assertValidContent } from "./validate";

// Runs whenever this module loads, including while `next build` renders the pages,
// so invalid content stops the build with a list of problems.
assertValidContent({ tracks, topics, questions, challenges, courses, infoPages });

export { challenges, courses, infoPageIds, infoPages, questions, topics, tracks, type InfoPageId };
export type * from "./types";

/** Names one question or challenge. */
export interface ItemRef {
  kind: "question" | "challenge";
  id: string;
}

/** A step on a station: a question or a challenge, with what lists of steps show. */
export interface StudyItem extends ItemRef {
  topic: TopicId;
  level: Level;
  title: LocalizedText;
}

export const questionItems: StudyItem[] = questions.map((q) => ({ kind: "question", id: q.id, topic: q.topic, level: q.level, title: q.prompt }));
export const challengeItems: StudyItem[] = challenges.map((c) => ({ kind: "challenge", id: c.id, topic: c.topic, level: c.level, title: c.title }));

/** A TopicId always names a topic (types and validate.ts guarantee it); any other text may not. */
export function getTopic(id: TopicId): Topic;
export function getTopic(id: string): Topic | undefined;
export function getTopic(id: string): Topic | undefined {
  return topics.find((t) => t.id === id);
}

export function getQuestion(id: string): Question | undefined {
  return questions.find((q) => q.id === id);
}

export function getChallenge(id: string): Challenge | undefined {
  return challenges.find((c) => c.id === id);
}

export function getItem({ kind, id }: ItemRef): StudyItem | undefined {
  return (kind === "question" ? questionItems : challengeItems).find((item) => item.id === id);
}

/** Questions first, then challenges. */
export function itemsForTopic(topic: TopicId): StudyItem[] {
  return [...questionItems, ...challengeItems].filter((item) => item.topic === topic);
}

/** Every item in route order: station by station. */
export const studyRoute: StudyItem[] = topics.flatMap((t) => itemsForTopic(t.id));

/** Path without the language: pass it to the Link from i18n/navigation, which adds /ar or /en. */
export function itemHref({ kind, id }: ItemRef): string {
  return `/${kind === "question" ? "questions" : "challenges"}/${id}`;
}

/** The step after this one on the route, or null after the last station. */
export function itemAfter({ kind, id }: ItemRef): StudyItem | null {
  const i = studyRoute.findIndex((s) => s.kind === kind && s.id === id);
  return i >= 0 && i + 1 < studyRoute.length ? studyRoute[i + 1] : null;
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
