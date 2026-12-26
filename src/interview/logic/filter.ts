import type { Level, TopicId } from "../content/types";

/** What the mock interview and the search both narrow the content by. null means "all". */
export interface ContentFilter {
  topic: TopicId | null;
  level: Level | null;
}

export function matchesFilter(item: { topic: TopicId; level: Level }, filter: ContentFilter): boolean {
  return (!filter.topic || item.topic === filter.topic) && (!filter.level || item.level === filter.level);
}
