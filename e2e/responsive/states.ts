import type { Page } from "@playwright/test";
import { getChallenge, infoPageIds } from "../../src/interview/content";
import type { AppLocale } from "../../src/interview/i18n/routing";
import { messages } from "../../src/interview/i18n/messages";
import type { AppData } from "../../src/interview/storage/schema";
import { busyLearner, finishedLearner, longestContent, runningInterview } from "./saved-data";

export interface Visit {
  page: Page;
  locale: AppLocale;
  m: (typeof messages)[AppLocale];
}

/** One page in one condition. */
export interface State {
  name: string;
  /** Path without the language. */
  path: (longest: ReturnType<typeof longestContent>) => string;
  /** What this browser has saved before the page opens. */
  saved?: (longest: ReturnType<typeof longestContent>) => AppData;
  /** What the learner does after the page has loaded, on a phone. */
  steps?: (visit: Visit) => Promise<void>;
  only?: AppLocale;
  /** For parts that only smaller windows have. */
  maxWidth?: number;
  /** Text that proves the state was really reached. */
  shows?: (m: Visit["m"]) => string;
  storageBlocked?: boolean;
}

export const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).filter({ visible: true }).first();

export async function typeCode(page: Page, code: string) {
  await page.locator(".cm-content").click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Delete");
  await page.keyboard.insertText(code);
}

export async function runCode({ page, m }: Visit) {
  await button(page, m.challenge.run).click();
  await button(page, m.challenge.run).waitFor({ timeout: 10_000 });
}

const openAnswer = async ({ page, m }: Visit) => button(page, m.question.showAnswer).click();
const openSheet = async ({ page, m }: Visit) => button(page, m.notes.open).click();
const importFile = async ({ page }: Visit, contents: string) =>
  page.locator("input[type=file]").setInputFiles({ name: "codemap.json", mimeType: "application/json", buffer: Buffer.from(contents) });

const LONG_RESULT = `function PLACEHOLDER() { console.log("a long line of output ".repeat(12)); throw new Error("Something with a really long explanation: " + "x".repeat(90)); }`;

export const STATES: State[] = [
  // ---- home and map
  { name: "home, new learner", path: () => "" },
  { name: "home, reviews due and an unfinished interview", path: () => "", saved: ({ prompt }) => busyLearner(runningInterview(prompt)), shows: (m) => m.mock.resumeTitle },
  { name: "home, everything finished", path: () => "", saved: finishedLearner, shows: (m) => m.home.allDone },
  { name: "menu open", path: () => "", saved: () => busyLearner(), maxWidth: 1023, steps: async ({ page, m }) => page.getByRole("button", { name: m.nav.menu }).click() },
  {
    name: "saving is blocked",
    path: () => "/questions/js-equality",
    storageBlocked: true,
    steps: async (visit) => {
      await openAnswer(visit);
      await button(visit.page, visit.m.question.knew).click();
    },
    shows: (m) => m.storage.unavailable,
  },

  // ---- station
  { name: "station, JavaScript", path: ({ topicTitle }) => `/topics/${topicTitle}` },
  { name: "station, React, in progress", path: ({ topicSummary }) => `/topics/${topicSummary}`, saved: () => busyLearner(), shows: (m) => m.topic.status.review },

  // ---- question
  { name: "question, longest text", path: ({ prompt }) => `/questions/${prompt}`, saved: () => busyLearner() },
  { name: "question, longest code line", path: ({ codeLine }) => `/questions/${codeLine}` },
  { name: "question, longest code", path: ({ codeBlock }) => `/questions/${codeBlock}` },
  { name: "answer open", path: ({ answer }) => `/questions/${answer}`, steps: openAnswer, shows: (m) => m.question.deep },
  { name: "answer open, longest code and output", path: ({ outputLine }) => `/questions/${outputLine}`, steps: openAnswer, shows: (m) => m.question.output },
  {
    name: "answer open, in English too, and marked",
    path: ({ answer }) => `/questions/${answer}`,
    saved: () => busyLearner(),
    only: "ar",
    steps: async (visit) => {
      await openAnswer(visit);
      await button(visit.page, visit.m.question.showEnglish).click();
      await button(visit.page, visit.m.question.didNotKnow).click();
    },
    shows: (m) => m.question.savedUnknown,
  },

  // ---- note
  { name: "question, long note saved", path: () => `/questions/js-equality`, saved: () => busyLearner(), shows: (m) => m.notes.openFilled },
  { name: "note sheet, empty", path: ({ prompt }) => `/questions/${prompt}`, maxWidth: 1023, steps: openSheet },
  {
    name: "note sheet, long note saved",
    path: () => `/questions/js-equality`,
    maxWidth: 1023,
    steps: async (visit) => {
      await openSheet(visit);
      await visit.page.locator("dialog textarea").fill("سطر طويل من الملاحظة, and English beside it. ".repeat(60));
      await visit.page.locator("dialog").getByText(visit.m.notes.saved, { exact: true }).waitFor();
    },
  },
  {
    name: "note sheet, cleared",
    path: () => `/questions/js-equality`,
    maxWidth: 1023,
    steps: async (visit) => {
      await openSheet(visit);
      await visit.page.locator("dialog textarea").fill("سأمسح هذا");
      await button(visit.page, visit.m.notes.clear).click();
    },
    shows: (m) => m.notes.undo,
  },
  {
    name: "note sheet, not saved",
    path: () => `/questions/js-equality`,
    maxWidth: 1023,
    storageBlocked: true,
    steps: async (visit) => {
      await openSheet(visit);
      await visit.page.locator("dialog textarea").fill("لن تُحفظ هذه الملاحظة");
    },
    shows: (m) => m.notes.notSaved,
  },

  // ---- challenge
  { name: "challenge", path: ({ challengePrompt }) => `/challenges/${challengePrompt}`, saved: () => busyLearner() },
  {
    name: "challenge, hint and failing results",
    path: ({ tests }) => `/challenges/${tests}`,
    steps: async (visit) => {
      await runCode(visit);
      await button(visit.page, visit.m.challenge.showHint).click();
      for (const summary of await visit.page.locator("details summary").all()) await summary.click();
    },
    shows: (m) => m.challenge.hintTitle,
  },
  {
    name: "challenge, longest hint",
    path: ({ hint }) => `/challenges/${hint}`,
    steps: async ({ page, m }) => button(page, m.challenge.showHint).click(),
    shows: (m) => m.challenge.hintTitle,
  },
  { name: "challenge, longest values in the results", path: ({ expected }) => `/challenges/${expected}`, steps: runCode, shows: (m) => m.challenge.expected },
  {
    name: "challenge, solution",
    path: ({ solution }) => `/challenges/${solution}`,
    steps: async (visit) => {
      await button(visit.page, visit.m.challenge.showHint).click();
      await button(visit.page, visit.m.challenge.showSolution).click();
    },
    shows: (m) => m.challenge.hideSolution,
  },
  {
    name: "challenge, long errors and console output",
    path: () => `/challenges/js-once`,
    steps: async (visit) => {
      await typeCode(visit.page, LONG_RESULT.replace("PLACEHOLDER", "once"));
      await runCode(visit);
    },
    shows: (m) => m.challenge.consoleOutput,
  },
  {
    name: "challenge, code does not start",
    path: () => `/challenges/js-once`,
    steps: async (visit) => {
      await typeCode(visit.page, "function once(fn) {");
      await runCode(visit);
    },
    shows: (m) => m.challenge.compileError,
  },
  {
    name: "challenge, code never ends",
    path: () => `/challenges/js-once`,
    steps: async (visit) => {
      await typeCode(visit.page, "function once(fn) { while (true) {} }");
      await runCode(visit);
    },
    shows: (m) => m.challenge.timeout,
  },
  {
    name: "challenge, every test passed",
    path: () => `/challenges/js-once`,
    steps: async (visit) => {
      await typeCode(visit.page, getChallenge("js-once")!.solution);
      await runCode(visit);
    },
    shows: (m) => m.challenge.allPassed,
  },

  // ---- mock interview
  { name: "mock setup", path: () => "/mock" },
  {
    name: "mock setup, too few questions",
    path: () => "/mock",
    steps: async ({ page }) => {
      await page.locator("select").first().selectOption("closures");
      await page.locator("label:has(input[type=radio])").last().click();
    },
  },
  { name: "mock question", path: () => "/mock", saved: ({ prompt }) => ({ ...finishedLearner(), mockSession: runningInterview(prompt) }), shows: (m) => m.mock.skip },
  { name: "mock answer, last minute", path: () => "/mock", saved: ({ answer }) => ({ ...finishedLearner(), mockSession: runningInterview(answer, { revealed: true, minutesAgo: 29.5 }) }), shows: (m) => m.question.selfCheck },
  {
    name: "mock question, finish now?",
    path: () => "/mock",
    saved: ({ prompt }) => ({ ...finishedLearner(), mockSession: runningInterview(prompt) }),
    steps: async ({ page, m }) => button(page, m.mock.finishNow).click(),
    shows: (m) => m.mock.finishTitle,
  },
  { name: "mock summary, time ran out", path: () => "/mock", saved: ({ prompt }) => ({ ...finishedLearner(), mockSession: runningInterview(prompt, { minutesAgo: 60, index: 12 }) }), shows: (m) => m.mock.timeUpAway },

  // ---- review
  { name: "review, nothing yet", path: () => "/review", shows: (m) => m.review.emptyTitle },
  { name: "review question", path: () => "/review", saved: () => busyLearner(), shows: (m) => m.question.showAnswer },
  {
    name: "review answer, marked",
    path: () => "/review",
    saved: () => busyLearner(),
    steps: async (visit) => {
      await openAnswer(visit);
      await button(visit.page, visit.m.question.didNotKnow).click();
    },
    shows: (m) => m.review.nextQuestion,
  },
  {
    name: "review, done",
    path: () => "/review",
    saved: () => {
      const data = busyLearner();
      let kept = 0;
      for (const [id, record] of Object.entries(data.questions)) if (record.review?.dueOn === "2026-12-26" && kept++ > 0) delete data.questions[id];
      return data;
    },
    steps: async (visit) => {
      await openAnswer(visit);
      await button(visit.page, visit.m.question.didNotKnow).click();
      await button(visit.page, visit.m.review.finish).click();
    },
    shows: (m) => m.review.doneTitle,
  },

  // ---- progress
  { name: "progress, empty", path: () => "/progress", shows: (m) => m.progress.mocksEmpty },
  { name: "progress, long history", path: () => "/progress", saved: () => busyLearner(), shows: (m) => m.progress.weakIntro },
  { name: "progress, import failed", path: () => "/progress", steps: (visit) => importFile(visit, "not a CodeMap file"), shows: (m) => m.progress.importFailed },
  { name: "progress, import done", path: () => "/progress", steps: (visit) => importFile(visit, JSON.stringify({ app: "codemap", version: 2, data: busyLearner() })) },

  // ---- search
  { name: "search, everything", path: () => "/search", saved: () => busyLearner(), shows: (m) => m.search.missed },
  { name: "search, filtered", path: () => "/search?q=e&topic=copying-arrays&level=junior&missed=1", saved: () => busyLearner(), shows: (m) => m.search.clear },
  { name: "search, no results", path: () => "/search?q=zzzz&level=mid", shows: (m) => m.search.noResults },

  // ---- notes page
  { name: "notes, empty", path: () => "/notes", shows: (m) => m.notesPage.empty },
  { name: "notes, long notes", path: () => "/notes", saved: () => busyLearner() },
  { name: "notes, no match", path: () => "/notes", saved: () => busyLearner(), steps: async ({ page }) => page.locator("input[type=search]").fill("a word that is in no note at all, with a long tail") },

  // ---- about the site
  ...infoPageIds.map((id): State => ({ name: `${id} page`, path: () => `/${id}` })),

  // ---- errors
  { name: "404", path: () => "/no/such/page", shows: (m) => m.notFound.title },
];
