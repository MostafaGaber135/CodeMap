import { afterAll, describe, expect, it } from "vitest";
import { challenges, courses, questions, topics, tracks } from "./index";
import { findContentProblems, type ContentSet } from "./validate";
import { loadHarness } from "../runner/harness.node";
import { wrongSolutions } from "./wrong-solutions";

const content: ContentSet = { tracks, topics, questions, challenges, courses };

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
    const problems = findContentProblems(broken);
    expect(problems).toContain(`question ${content.questions[0].id}: duplicate id`);
    expect(problems).toContain(`question ${content.questions[1].id}: unknown topic nope`);
    expect(problems).toContain(`challenge ${content.challenges[0].id} prompt: unbalanced backticks in ar text`);
    expect(problems).toContain(`challenge ${content.challenges[0].id} prompt: empty en text`);
    expect(problems).toContain(`course ${content.courses[0].url}: listed twice`);
  });
});

/** Runs a JavaScript sample with a console that records each line, then waits for timers. */
async function runSample(source: string): Promise<string> {
  const lines: string[] = [];
  const fakeConsole = { log: (...args: unknown[]) => lines.push(args.map(String).join(" ")) };
  new Function("console", source)(fakeConsole);
  await new Promise((resolve) => setTimeout(resolve, 50));
  return lines.join("\n");
}

describe("every JavaScript question prints exactly its stated output", () => {
  for (const q of questions.filter((q) => q.code.language === "js")) {
    it(q.id, async () => {
      expect(await runSample(q.code.source)).toBe(q.output);
    });
  }
});

describe("challenges", () => {
  const runSuite = loadHarness();

  for (const c of challenges) {
    const request = (code: string) => ({
      code,
      functionName: c.functionName,
      tests: c.tests.map((t) => ({ code: t.code, expected: t.expected })),
    });

    it(`${c.id}: the reference solution passes every test`, () => {
      const result = runSuite(request(c.solution));
      expect(result.kind).toBe("done");
      if (result.kind === "done") expect(result.tests.map((t) => t.pass)).toEqual(c.tests.map(() => true));
    });

    it(`${c.id}: the starter code fails (the tests really test something)`, () => {
      const result = runSuite(request(c.starter));
      expect(result.kind).toBe("done");
      if (result.kind === "done") expect(result.tests.some((t) => !t.pass)).toBe(true);
    });
  }
});

describe("common wrong answers fail clearly", () => {
  const runSuite = loadHarness();
  const report: string[] = [];
  afterAll(() => {
    if (process.env.SHOW_WRONG) console.info(report.join("\n"));
  });

  it("every challenge has wrong answers to check", () => {
    for (const c of challenges) expect(wrongSolutions.some((w) => w.challengeId === c.id)).toBe(true);
  });

  for (const w of wrongSolutions) {
    it(`${w.challengeId}: ${w.mistake}`, () => {
      const c = challenges.find((x) => x.id === w.challengeId);
      expect(c).toBeDefined();
      if (!c) return;
      const result = runSuite({
        code: w.code,
        functionName: c.functionName,
        tests: c.tests.map((t) => ({ code: t.code, expected: t.expected })),
      });
      expect(result.kind).toBe("done");
      const failing = result.kind === "done" ? result.tests.filter((t) => !t.pass).length : 0;
      report.push(`${c.id} | ${w.mistake} | passes ${c.tests.length - failing} of ${c.tests.length}`);
      if (process.env.SHOW_WRONG) console.info(`[wrong answer] ${c.id} | ${w.mistake} | passes ${c.tests.length - failing} of ${c.tests.length}`);
      expect(failing).toBeGreaterThanOrEqual(w.minFailing);
    });
  }
});
