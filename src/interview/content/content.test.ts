import { describe, expect, it } from "vitest";
import { challenges, courses, getChallenge, infoPages, questions, topics, tracks, type Challenge } from "./index";
import { findContentProblems, type ContentSet } from "./validate";
import { loadHarness } from "../testing/load-harness";
import { wrongSolutions } from "../testing/wrong-solutions";

const content: ContentSet = { tracks, topics, questions, challenges, courses, infoPages };

describe("content check", () => {
  it("has no problems", () => {
    expect(findContentProblems(content)).toEqual([]);
  });

  it("rejects broken content", () => {
    const broken: ContentSet = structuredClone(content);
    broken.questions.push({ ...broken.questions[0] }); // duplicate id
    broken.questions[1] = { ...broken.questions[1], topic: "nope" as never };
    broken.challenges[0] = { ...broken.challenges[0], prompt: { ar: "missing `backtick", en: "" } };
    broken.courses.push({ ...broken.courses[0] });
    broken.infoPages.help.sections[0].links = [{ label: { ar: "رابط", en: "" }, href: "javascript:alert(1)" }];
    const problems = findContentProblems(broken);
    expect(problems).toContain(`question ${content.questions[0].id}: duplicate id`);
    expect(problems).toContain(`question ${content.questions[1].id}: unknown topic nope`);
    expect(problems).toContain(`challenge ${content.challenges[0].id} prompt: unbalanced backticks in ar text`);
    expect(problems).toContain(`challenge ${content.challenges[0].id} prompt: empty en text`);
    expect(problems).toContain(`course ${content.courses[0].url}: listed twice`);
    expect(problems).toContain("page help section 1 link: empty en text");
    expect(problems).toContain("page help section 1: javascript:alert(1) is not a page of this site or an https address");
  });
});

const runSuite = loadHarness();

/** Runs code against a challenge's tests and returns whether each one passed. */
async function runTests(challenge: Challenge, code: string): Promise<boolean[]> {
  const result = await runSuite({
    code,
    functionName: challenge.functionName,
    tests: challenge.tests.map((t) => ({ code: t.code, expected: t.expected })),
  });
  if (result.kind !== "done") throw new Error(`the run ended with ${result.kind}`);
  return result.tests.map((t) => t.pass);
}

describe("challenges", () => {
  for (const challenge of challenges) {
    it(`${challenge.id}: the reference solution passes every test`, async () => {
      expect(await runTests(challenge, challenge.solution)).toEqual(challenge.tests.map(() => true));
    });

    it(`${challenge.id}: the starter code passes no test (each one really tests something)`, async () => {
      expect(await runTests(challenge, challenge.starter)).toEqual(challenge.tests.map(() => false));
    });
  }
});

describe("common wrong answers fail clearly", () => {
  it("every challenge has wrong answers to check", () => {
    for (const c of challenges) expect(wrongSolutions.some((w) => w.challengeId === c.id)).toBe(true);
  });

  for (const wrong of wrongSolutions) {
    it(`${wrong.challengeId}: ${wrong.mistake}`, async () => {
      const challenge = getChallenge(wrong.challengeId);
      if (!challenge) throw new Error(`no challenge called ${wrong.challengeId}`);
      const failing = (await runTests(challenge, wrong.code)).filter((pass) => !pass).length;
      expect(failing).toBeGreaterThanOrEqual(wrong.minFailing);
    });
  }
});
