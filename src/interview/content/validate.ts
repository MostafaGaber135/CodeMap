import type { Challenge, LocalizedText, Question, Topic, Track } from "./types";

export interface ContentSet {
  tracks: Track[];
  topics: Topic[];
  questions: Question[];
  challenges: Challenge[];
}

/** Questions a mock interview draws; content must provide at least this many. */
export const MOCK_QUESTION_COUNT = 5;

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Returns every problem found. An empty list means the content is valid. */
export function findContentProblems(content: ContentSet): string[] {
  const problems: string[] = [];
  const trackIds = new Set(content.tracks.map((t) => t.id));
  const topicIds = new Set<string>();

  const checkText = (where: string, text: LocalizedText) => {
    for (const [locale, value] of Object.entries(text)) {
      if (!value || !value.trim()) problems.push(`${where}: empty ${locale} text`);
      else if ((value.match(/`/g) ?? []).length % 2 !== 0) {
        problems.push(`${where}: unbalanced backticks in ${locale} text`);
      }
    }
  };

  for (const topic of content.topics) {
    if (topicIds.has(topic.id)) problems.push(`topic ${topic.id}: duplicate id`);
    topicIds.add(topic.id);
    if (!trackIds.has(topic.track)) problems.push(`topic ${topic.id}: unknown track ${topic.track}`);
    checkText(`topic ${topic.id} title`, topic.title);
    checkText(`topic ${topic.id} summary`, topic.summary);
  }

  const itemIds = new Set<string>();
  const checkId = (kind: string, id: string) => {
    if (!SLUG.test(id)) problems.push(`${kind} ${id}: id must be lowercase-with-dashes`);
    if (itemIds.has(id)) problems.push(`${kind} ${id}: duplicate id`);
    itemIds.add(id);
  };

  for (const q of content.questions) {
    checkId("question", q.id);
    if (!topicIds.has(q.topic)) problems.push(`question ${q.id}: unknown topic ${q.topic}`);
    checkText(`question ${q.id} prompt`, q.prompt);
    checkText(`question ${q.id} short answer`, q.answer.short);
    checkText(`question ${q.id} deep answer`, q.answer.deep);
    checkText(`question ${q.id} mistake`, q.answer.mistake);
    if (!q.code.source.trim()) problems.push(`question ${q.id}: empty code`);
    if (!q.output.trim()) problems.push(`question ${q.id}: empty output`);
  }

  for (const c of content.challenges) {
    checkId("challenge", c.id);
    if (!topicIds.has(c.topic)) problems.push(`challenge ${c.id}: unknown topic ${c.topic}`);
    checkText(`challenge ${c.id} title`, c.title);
    checkText(`challenge ${c.id} prompt`, c.prompt);
    if (!IDENTIFIER.test(c.functionName)) {
      problems.push(`challenge ${c.id}: functionName is not a valid identifier`);
    }
    for (const [field, source] of [["starter", c.starter], ["solution", c.solution]] as const) {
      if (!source.includes(`function ${c.functionName}(`)) {
        problems.push(`challenge ${c.id}: ${field} must declare function ${c.functionName}`);
      }
    }
    if (c.tests.length < 3) problems.push(`challenge ${c.id}: needs at least 3 tests`);
    c.tests.forEach((t, i) => {
      checkText(`challenge ${c.id} test ${i + 1} name`, t.name);
      if (!/\breturn\b/.test(t.code)) problems.push(`challenge ${c.id} test ${i + 1}: code must return a value`);
    });
  }

  for (const topic of content.topics) {
    const count =
      content.questions.filter((q) => q.topic === topic.id).length +
      content.challenges.filter((c) => c.topic === topic.id).length;
    if (count === 0) problems.push(`topic ${topic.id}: has no questions or challenges`);
  }

  if (content.questions.length < MOCK_QUESTION_COUNT) {
    problems.push(`a mock interview needs at least ${MOCK_QUESTION_COUNT} questions`);
  }

  return problems;
}

export function assertValidContent(content: ContentSet): void {
  const problems = findContentProblems(content);
  if (problems.length > 0) {
    throw new Error(`Interview content is invalid:\n- ${problems.join("\n- ")}`);
  }
}
