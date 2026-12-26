import type { Challenge, Course, InfoPage, LocalizedText, Question, Topic, Track } from "./types";

export interface ContentSet {
  tracks: Track[];
  topics: Topic[];
  questions: Question[];
  challenges: Challenge[];
  courses: Course[];
  infoPages: Record<string, InfoPage>;
}

/** Every language a text must have. Keep in step with Locale in types.ts. */
const LOCALES = ["ar", "en"] as const;

/** The shortest mock interview; the content must provide at least this many questions. */
const MOCK_QUESTION_COUNT = 5;

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const PLAYLIST = /^https:\/\/www\.youtube\.com\/playlist\?list=[\w-]+$/;
/** Where answers are checked: MDN (English pages), react.dev, or the ECMAScript specification. */
const SOURCE = /^https:\/\/(developer\.mozilla\.org\/en-US\/docs\/|react\.dev\/|tc39\.es\/ecma262\/)[^\s]*$/;

/** A page of this site ("/review", "/progress#data") or an address on another one. */
const LINK = /^(\/[a-z/-]*(#[a-z-]+)?|https:\/\/[^\s]+)$/;

type Report = (problem: string) => void;

function checkText(where: string, text: LocalizedText, report: Report) {
  for (const locale of LOCALES) {
    const value = (text as Partial<LocalizedText>)[locale];
    if (!value?.trim()) report(`${where}: empty ${locale} text`);
    else if (value.split("`").length % 2 === 0) report(`${where}: unbalanced backticks in ${locale} text`);
  }
}

function checkTopics({ tracks, topics, questions, challenges }: ContentSet, report: Report) {
  const seen = new Set<string>();
  for (const topic of topics) {
    const where = `topic ${topic.id}`;
    if (seen.has(topic.id)) report(`${where}: duplicate id`);
    seen.add(topic.id);
    if (!tracks.some((t) => t.id === topic.track)) report(`${where}: unknown track ${topic.track}`);
    checkText(`${where} title`, topic.title, report);
    checkText(`${where} summary`, topic.summary, report);
    if (![...questions, ...challenges].some((item) => item.topic === topic.id)) report(`${where}: has no questions or challenges`);
  }
}

function checkTracks({ tracks, topics }: ContentSet, report: Report) {
  for (const track of tracks) {
    if (!track.branchesFrom) continue;
    const from = topics.find((t) => t.id === track.branchesFrom);
    if (!from) report(`track ${track.id}: branches from unknown topic ${track.branchesFrom}`);
    else if (from.track === track.id) report(`track ${track.id}: cannot branch from its own station`);
  }
}

/** Questions and challenges share one set of ids. */
function checkItemIds({ topics, questions, challenges }: ContentSet, report: Report) {
  const seen = new Set<string>();
  const items = [...questions.map((q) => ({ kind: "question", ...q })), ...challenges.map((c) => ({ kind: "challenge", ...c }))];
  for (const { kind, id, topic } of items) {
    if (!SLUG.test(id)) report(`${kind} ${id}: id must be lowercase-with-dashes`);
    if (seen.has(id)) report(`${kind} ${id}: duplicate id`);
    seen.add(id);
    if (!topics.some((t) => t.id === topic)) report(`${kind} ${id}: unknown topic ${topic}`);
  }
}

function checkQuestion(q: Question, report: Report) {
  const where = `question ${q.id}`;
  checkText(`${where} prompt`, q.prompt, report);
  checkText(`${where} short answer`, q.answer.short, report);
  checkText(`${where} deep answer`, q.answer.deep, report);
  checkText(`${where} mistake`, q.answer.mistake, report);
  if (!q.code.source.trim()) report(`${where}: empty code`);
  if (!q.output.trim()) report(`${where}: empty output`);
  if (q.sources.length === 0) report(`${where}: needs at least one source`);
  if (new Set(q.sources).size !== q.sources.length) report(`${where}: a source is listed twice`);
  for (const url of q.sources) {
    if (!SOURCE.test(url)) report(`${where}: source ${url} is not an MDN, react.dev or ECMAScript link`);
  }
}

function checkChallenge(c: Challenge, report: Report) {
  const where = `challenge ${c.id}`;
  checkText(`${where} title`, c.title, report);
  checkText(`${where} prompt`, c.prompt, report);
  checkText(`${where} hint`, c.hint, report);
  if (!IDENTIFIER.test(c.functionName)) report(`${where}: functionName is not a valid identifier`);
  for (const field of ["starter", "solution"] as const) {
    const declared = c[field].includes(`function ${c.functionName}(`) || c[field].includes(`class ${c.functionName} `);
    if (!declared) report(`${where}: ${field} must declare function ${c.functionName}`);
  }
  if (c.tests.length < 3) report(`${where}: needs at least 3 tests`);
  c.tests.forEach((test, i) => {
    checkText(`${where} test ${i + 1} name`, test.name, report);
    if (!/\breturn\b/.test(test.code)) report(`${where} test ${i + 1}: code must return a value`);
  });
}

function checkCourses({ tracks, courses }: ContentSet, report: Report) {
  const seen = new Set<string>();
  for (const course of courses) {
    const where = `course ${course.url}`;
    if (!tracks.some((t) => t.id === course.track)) report(`${where}: unknown track ${course.track}`);
    if (!PLAYLIST.test(course.url)) report(`${where}: must be a https://www.youtube.com/playlist?list= link`);
    if (seen.has(course.url)) report(`${where}: listed twice`);
    seen.add(course.url);
    if (!course.title.trim() || !course.instructor.trim()) report(`${where}: missing title or instructor`);
  }
}

function checkInfoPage(id: string, page: InfoPage, report: Report) {
  const where = `page ${id}`;
  checkText(`${where} title`, page.title, report);
  checkText(`${where} description`, page.description, report);
  checkText(`${where} intro`, page.intro, report);
  page.sections.forEach((section, i) => {
    const part = `${where} section ${i + 1}`;
    checkText(`${part} title`, section.title, report);
    checkText(`${part} body`, section.body, report);
    section.list?.forEach((item) => checkText(`${part} list`, item, report));
    section.links?.forEach(({ label, href }) => {
      checkText(`${part} link`, label, report);
      if (!LINK.test(href)) report(`${part}: ${href} is not a page of this site or an https address`);
    });
  });
}

/** Returns every problem found. An empty list means the content is valid. */
export function findContentProblems(content: ContentSet): string[] {
  const problems: string[] = [];
  const report: Report = (problem) => problems.push(problem);
  checkTracks(content, report);
  checkTopics(content, report);
  checkItemIds(content, report);
  content.questions.forEach((q) => checkQuestion(q, report));
  content.challenges.forEach((c) => checkChallenge(c, report));
  checkCourses(content, report);
  for (const [id, page] of Object.entries(content.infoPages)) checkInfoPage(id, page, report);
  if (content.questions.length < MOCK_QUESTION_COUNT) report(`a mock interview needs at least ${MOCK_QUESTION_COUNT} questions`);
  return problems;
}

export function assertValidContent(content: ContentSet): void {
  const problems = findContentProblems(content);
  if (problems.length > 0) {
    throw new Error(`Interview content is invalid:\n- ${problems.join("\n- ")}`);
  }
}
