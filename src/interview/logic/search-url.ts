import { topics } from "../content";
import type { SearchFilters } from "./search";

// The search filters as the page's query string, so back, forward, the language switch and shared
// links keep them.

const MAX_QUERY_LENGTH = 200;

/** Reads the filters, ignoring values that do not exist. */
export function readSearchParams(params: URLSearchParams): SearchFilters {
  const level = params.get("level");
  return {
    query: (params.get("q") ?? "").slice(0, MAX_QUERY_LENGTH),
    topic: topics.find((t) => t.id === params.get("topic"))?.id ?? null,
    level: level === "junior" || level === "mid" ? level : null,
    missed: params.get("missed") === "1",
  };
}

export function writeSearchParams({ query, topic, level, missed }: SearchFilters): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (topic) params.set("topic", topic);
  if (level) params.set("level", level);
  if (missed) params.set("missed", "1");
  return params.toString();
}
