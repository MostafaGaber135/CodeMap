import { challengeItems, getChallenge, getQuestion, getTopic, questionItems, type Locale, type StudyItem } from "../content";
import type { AppData } from "../storage/schema";
import { matchesFilter, type ContentFilter } from "./filter";
import { isStillLearning } from "./review";

// Search over questions and challenges, in the browser. Matches in both languages and in code, so
// "closure", "الإغلاق" and "setTimeout" all work from either interface. Arabic is normalised so
// spelling variants match: diacritics, tatweel, alef forms, ta marbuta and alef maqsura.

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ً-ْٰـ]/g, "") // diacritics and tatweel
    .replace(/[آأإٱ]/g, "ا") // alef forms -> ا
    .replace(/ة/g, "ه") // ة -> ه
    .replace(/ى/g, "ي") // ى -> ي
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Every word of the query must appear somewhere in the text. */
export function matches(haystack: string, query: string): boolean {
  const words = normalize(query).split(" ").filter(Boolean);
  if (words.length === 0) return true;
  const text = normalize(haystack);
  return words.every((w) => text.includes(w));
}

export interface SearchFilters extends ContentFilter {
  query: string;
  /** Only questions marked "I did not know it" that are still being learned. */
  missed: boolean;
}

/** Everything a query may match, in both languages. The longer answers only in the current one. */
function searchableText({ kind, id, topic }: StudyItem, locale: Locale): string {
  const topicTitle = getTopic(topic).title;
  const parts = [topicTitle.ar, topicTitle.en];
  const question = kind === "question" ? getQuestion(id) : undefined;
  if (question) {
    const { short, deep, mistake } = question.answer;
    parts.push(question.prompt.ar, question.prompt.en, question.code.source, short.ar, short.en, deep[locale], mistake[locale]);
  }
  const challenge = kind === "challenge" ? getChallenge(id) : undefined;
  if (challenge) {
    parts.push(challenge.title.ar, challenge.title.en, challenge.prompt.ar, challenge.prompt.en, challenge.functionName);
  }
  return parts.join("\n");
}

export function search(filters: SearchFilters, data: AppData, locale: Locale): StudyItem[] {
  const pool = filters.missed
    ? questionItems.filter((item) => isStillLearning(data.questions[item.id]))
    : [...questionItems, ...challengeItems];
  return pool.filter((item) => matchesFilter(item, filters) && matches(searchableText(item, locale), filters.query));
}
