import { describe, expect, it } from "vitest";
import { challenges, questions, topics, tracks } from "./index";
import { findContentProblems, type ContentSet } from "./validate";
import { loadHarness } from "../runner/harness.node";

const content: ContentSet = { tracks, topics, questions, challenges };

describe("content check", () => {
  it("has no problems", () => {
    expect(findContentProblems(content)).toEqual([]);
  });

  it("rejects broken content", () => {
    const broken: ContentSet = structuredClone(content);
    broken.questions.push({ ...broken.questions[0] }); // duplicate id
    broken.questions[1] = { ...broken.questions[1], topic: "nope" as never };
    broken.challenges[0] = { ...broken.challenges[0], prompt: { ar: "missing `backtick" } };
    const problems = findContentProblems(broken);
    expect(problems).toContain(`question ${content.questions[0].id}: duplicate id`);
    expect(problems).toContain(`question ${content.questions[1].id}: unknown topic nope`);
    expect(problems).toContain(`challenge ${content.challenges[0].id} prompt: unbalanced backticks in ar text`);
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
