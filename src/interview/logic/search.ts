import { challenges, getTopic, questions, type Level, type Locale, type TopicId } from "../content";
import type { AppData } from "../storage/schema";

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

export interface SearchFilters {
  query: string;
  topic: TopicId | null;
  level: Level | null;
  /** Only questions marked "I did not know it" that are still being learned. */
  missed: boolean;
}

export interface SearchHit {
  kind: "question" | "challenge";
  id: string;
  topic: TopicId;
  level: Level;
}

export function search(filters: SearchFilters, data: AppData, locale: Locale): SearchHit[] {
  const other: Locale = locale === "ar" ? "en" : "ar";
  const isMissed = (id: string) => {
    const r = data.questions[id];
    return !!r && (r.status === "unknown" || !!r.review);
  };
  const byFilters = (topic: TopicId, level: Level) => (!filters.topic || topic === filters.topic) && (!filters.level || level === filters.level);

  const topicText = (id: TopicId) => {
    const t = getTopic(id);
    return t ? `${t.title.ar} ${t.title.en}` : "";
  };

  const hits: { hit: SearchHit; text: string }[] = [];
  for (const q of questions) {
    if (!byFilters(q.topic, q.level) || (filters.missed && !isMissed(q.id))) continue;
    const text = [q.prompt[locale], q.prompt[other], q.code.source, q.answer.short[locale], q.answer.short[other], q.answer.deep[locale], q.answer.mistake[locale], topicText(q.topic)].join(" \n ");
    hits.push({ hit: { kind: "question", id: q.id, topic: q.topic, level: q.level }, text });
  }
  if (!filters.missed) {
    for (const c of challenges) {
      if (!byFilters(c.topic, c.level)) continue;
      const text = [c.title[locale], c.title[other], c.prompt[locale], c.prompt[other], c.functionName, topicText(c.topic)].join(" \n ");
      hits.push({ hit: { kind: "challenge", id: c.id, topic: c.topic, level: c.level }, text });
    }
  }
  return hits.filter((h) => matches(h.text, filters.query)).map((h) => h.hit);
}
