// Content model for the interview product. Every question and challenge is a typed object
// in this folder, so `next build` (TypeScript) rejects content with a missing or wrong field,
// and validateContent() rejects what types cannot express (duplicate ids, empty text, ...).

/** Interface languages. Arabic first; add "en" here, then TypeScript lists every missing string. */
export type Locale = "ar";

/**
 * Text shown to learners. Inline code goes between backticks: `const`, `useEffect`.
 * A blank line starts a new paragraph.
 */
export type LocalizedText = Record<Locale, string>;

export type TrackId = "javascript" | "react";

export type TopicId =
  | "types-equality"
  | "closures"
  | "this-binding"
  | "event-loop"
  | "react-state"
  | "react-effects";

export type Level = "junior" | "mid";

export interface Track {
  id: TrackId;
  /** Technology name, never translated. */
  name: string;
}

export interface Topic {
  id: TopicId;
  track: TrackId;
  title: LocalizedText;
  /** One sentence: what this station is about. */
  summary: LocalizedText;
}

export interface CodeSample {
  language: "js" | "jsx";
  source: string;
}

export interface Question {
  id: string;
  topic: TopicId;
  level: Level;
  prompt: LocalizedText;
  code: CodeSample;
  /**
   * The exact output the code produces, one line per console.log (or what the screen shows).
   * Checked by src/interview/content/content.test.ts, which runs every sample.
   */
  output: string;
  answer: {
    /** What to say in the interview: two or three sentences. */
    short: LocalizedText;
    /** Why it works this way. */
    deep: LocalizedText;
    /** A mistake candidates often make with this topic. */
    mistake: LocalizedText;
  };
}

/** JSON values: what a challenge test may expect. */
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

export interface ChallengeTest {
  name: LocalizedText;
  /**
   * Body of a function that receives the learner's function under its own name and returns
   * a value, e.g. `return add(2, 3);`. Runs in the sandbox, never on the page.
   */
  code: string;
  expected: Json;
}

export interface Challenge {
  id: string;
  topic: TopicId;
  level: Level;
  title: LocalizedText;
  prompt: LocalizedText;
  /** Name of the function the learner writes; tests call it. */
  functionName: string;
  starter: string;
  /** Reference solution. Content tests check that it passes every test case. */
  solution: string;
  tests: ChallengeTest[];
}
