import type { Challenge, Course, LocalizedText, Question, Topic, Track } from "./types";

export interface ContentSet {
  tracks: Track[];
  topics: Topic[];
  questions: Question[];
  challenges: Challenge[];
  courses: Course[];
}

/** Every language a text must have. Keep in step with Locale in types.ts. */
const LOCALES = ["ar", "en"] as const;

/** Questions a mock interview draws; content must provide at least this many. */
export const MOCK_QUESTION_COUNT = 5;

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Returns every problem found. An empty list means the content is valid. */
/** Where answers are checked: MDN (English pages), react.dev, or the ECMAScript specification. */
const SOURCE = /^https:\/\/(developer\.mozilla\.org\/en-US\/docs\/|react\.dev\/|tc39\.es\/ecma262\/)[^\s]*$/;

export function findContentProblems(content: ContentSet): string[] {
  const problems: string[] = [];
  const trackIds = new Set(content.tracks.map((t) => t.id));
  const topicIds = new Set<string>();

  const checkText = (where: string, text: LocalizedText) => {
    for (const locale of LOCALES) {
      const value = (text as Record<string, string | undefined>)[locale];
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
    if (q.sources.length === 0) problems.push(`question ${q.id}: needs at least one source`);
    for (const url of q.sources) {
      if (!SOURCE.test(url)) problems.push(`question ${q.id}: source ${url} is not an MDN, react.dev or ECMAScript link`);
    }
    if (new Set(q.sources).size !== q.sources.length) problems.push(`question ${q.id}: a source is listed twice`);
  }

  for (const c of content.challenges) {
    checkId("challenge", c.id);
    if (!topicIds.has(c.topic)) problems.push(`challenge ${c.id}: unknown topic ${c.topic}`);
    checkText(`challenge ${c.id} title`, c.title);
    checkText(`challenge ${c.id} prompt`, c.prompt);
    checkText(`challenge ${c.id} hint`, c.hint);
    if (!IDENTIFIER.test(c.functionName)) {
      problems.push(`challenge ${c.id}: functionName is not a valid identifier`);
    }
    for (const [field, source] of [["starter", c.starter], ["solution", c.solution]] as const) {
      if (!source.includes(`function ${c.functionName}(`) && !source.includes(`class ${c.functionName} `)) {
        problems.push(`challenge ${c.id}: ${field} must declare function ${c.functionName}`);
      }
    }
    if (c.tests.length < 3) problems.push(`challenge ${c.id}: needs at least 3 tests`);
    c.tests.forEach((t, i) => {
      checkText(`challenge ${c.id} test ${i + 1} name`, t.name);
      if (!/\breturn\b/.test(t.code)) problems.push(`challenge ${c.id} test ${i + 1}: code must return a value`);
    });
  }

  for (const track of content.tracks) {
    if (track.branchesFrom) {
      const from = content.topics.find((t) => t.id === track.branchesFrom);
      if (!from) problems.push(`track ${track.id}: branches from unknown topic ${track.branchesFrom}`);
      else if (from.track === track.id) problems.push(`track ${track.id}: cannot branch from its own station`);
    }
  }

  const urls = new Set<string>();
  for (const course of content.courses) {
    if (!trackIds.has(course.track)) problems.push(`course ${course.url}: unknown track ${course.track}`);
    if (!/^https:\/\/www\.youtube\.com\/playlist\?list=[\w-]+$/.test(course.url)) {
      problems.push(`course ${course.url}: must be a https://www.youtube.com/playlist?list= link`);
    }
    if (urls.has(course.url)) problems.push(`course ${course.url}: listed twice`);
    urls.add(course.url);
    if (!course.title.trim() || !course.instructor.trim()) problems.push(`course ${course.url}: missing title or instructor`);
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
