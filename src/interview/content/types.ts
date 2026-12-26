// Content model for the interview product. Every question and challenge is a typed object
// in this folder, so `next build` (TypeScript) rejects content with a missing or wrong field,
// and validate.ts rejects what types cannot express (duplicate ids, empty text, ...).

/** Interface languages. Arabic is the default. Adding one here makes TypeScript list every missing text. */
export type Locale = "ar" | "en";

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
  | "copying-arrays"
  | "event-loop"
  | "promises-async"
  | "dom-events"
  | "react-components"
  | "react-state"
  | "react-effects"
  | "react-refs-hooks"
  | "react-context-forms";

export type Level = "junior" | "mid";

export interface Track {
  id: TrackId;
  /** Technology name, never translated. */
  name: string;
  /** The station of the main line where this line branches off. Omit for the main line. */
  branchesFrom?: TopicId;
}

/** A free course on YouTube. Shown on every station of its track. */
export interface Course {
  track: TrackId;
  title: string;
  instructor: string;
  /** The language the course is taught in. */
  language: Locale;
  url: string;
  /** How many videos the playlist has. */
  videos: number;
}

/** `href` is a page of this site without the language ("/review"), or a full https address. */
export interface InfoLink {
  label: LocalizedText;
  href: string;
}

export interface InfoSection {
  /** For links to this part of the page: /privacy#account. */
  id?: string;
  title: LocalizedText;
  body: LocalizedText;
  list?: LocalizedText[];
  courses?: Course[];
  links?: InfoLink[];
}

/** A page about the site itself, such as help or privacy. */
export interface InfoPage {
  title: LocalizedText;
  /** One sentence for search engines and link previews. */
  description: LocalizedText;
  intro: LocalizedText;
  sections: InfoSection[];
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
   * Checked by js-samples.test.ts and react-samples.test.ts, which run every sample.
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
  /**
   * Where the claims in the answer can be checked: pages on MDN, react.dev or the ECMAScript
   * specification. Not shown on the page yet; kept with the question for reviewers.
   */
  sources: string[];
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
  /** A nudge in the right direction, shown before the suggested solution. Never the answer itself. */
  hint: LocalizedText;
  /** Name of the function the learner writes; tests call it. */
  functionName: string;
  starter: string;
  /** Reference solution. Content tests check that it passes every test case. */
  solution: string;
  tests: ChallengeTest[];
}
