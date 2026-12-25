import { describe, expect, it } from "vitest";
import { MAX_LOG_LINES } from "./harness";
import { loadHarness } from "../testing/load-harness";

const runSuite = loadHarness();
const add = (code: string, tests: { code: string; expected: unknown }[]) =>
  runSuite({ code, functionName: "add", tests });

describe("code runner harness", () => {
  it("passes and fails tests by comparing JSON values", async () => {
    const result = await add("function add(a, b) { return a + b; }", [
      { code: "return add(1, 2);", expected: 3 },
      { code: "return add(1, 2);", expected: 4 },
      { code: "return [add(1, 1), { sum: add(2, 2) }];", expected: [2, { sum: 4 }] },
    ]);
    expect(result).toEqual({
      kind: "done",
      logs: [],
      tests: [
        { pass: true, actual: "3" },
        { pass: false, actual: "3" },
        { pass: true, actual: "[2, { sum: 4 }]" },
      ],
    });
  });

  it("does not count extra keys, undefined or wrong order as equal", async () => {
    const result = await add("function add() { return globalThis.__value; }", [
      { code: "return { a: 1, b: undefined };", expected: { a: 1 } },
      { code: "return [2, 1];", expected: [1, 2] },
      { code: "return undefined;", expected: null },
      { code: "return '1';", expected: 1 },
    ]);
    expect(result.kind === "done" && result.tests.map((t) => t.pass)).toEqual([false, false, false, false]);
  });

  it("reports an error thrown inside one test, and keeps running the others", async () => {
    const result = await add("function add(a) { if (a === 0) throw new TypeError('zero'); return a; }", [
      { code: "return add(0);", expected: 0 },
      { code: "return add(5);", expected: 5 },
    ]);
    expect(result.kind === "done" && result.tests).toEqual([
      { pass: false, error: "TypeError: zero" },
      { pass: true, actual: "5" },
    ]);
  });

  it("reports code that does not compile", async () => {
    const result = await add("function add(a, b) { return a + ; }", [{ code: "return add(1, 2);", expected: 3 }]);
    expect(result.kind).toBe("compile-error");
    expect(result.kind === "compile-error" && result.error).toMatch(/^SyntaxError/);
  });

  it("reports a missing or renamed function", async () => {
    expect((await add("function sum(a, b) { return a + b; }", [])).kind).toBe("missing-function");
    expect((await add("const add = 5;", [])).kind).toBe("missing-function");
  });

  it("captures console output, formatted, and caps it", async () => {
    const result = await add(
      `function add(a, b) {
        console.log("adding", a, b, [1, "x"], { k: null });
        for (let i = 0; i < 500; i++) console.log(i);
        return a + b;
      }`,
      [{ code: "return add(1, 2);", expected: 3 }]
    );
    expect(result.logs[0]).toBe('adding 1 2 [1, "x"] { k: null }');
    expect(result.logs).toHaveLength(MAX_LOG_LINES);
  });

  it("keeps its own helpers out of reach of learner code", async () => {
    // If learner code could replace the comparison helper, it could fake a pass.
    const result = await add(
      `var sameJson = () => true; globalThis.sameJson = () => true;
       function add() { return "wrong"; }`,
      [{ code: "return add();", expected: 1 }]
    );
    expect(result.kind === "done" && result.tests[0].pass).toBe(false);
  });

  it("restores console after the run, even when the code throws", async () => {
    const run = loadHarness();
    await run({ code: "throw new Error('boom')", functionName: "f", tests: [] });
    const again = await run({ code: "function f() { console.log('hi'); return 1; }", functionName: "f", tests: [{ code: "return f();", expected: 1 }] });
    expect(again.logs).toEqual(["hi"]);
  });

  it("waits for async tests", async () => {
    const result = await add("async function add(a, b) { await null; return a + b; }", [
      { code: "return await add(1, 2);", expected: 3 },
      { code: "return add(2, 2);", expected: 4 },
    ]);
    expect(result.kind === "done" && result.tests.map((t) => t.pass)).toEqual([true, true]);
  });

  it("fails an async test that never finishes, and still runs the next one", async () => {
    const started = Date.now();
    const result = await add("function add(a, b) { return a === 0 ? new Promise(() => {}) : a + b; }", [
      { code: "return await add(0, 1);", expected: 1 },
      { code: "return add(1, 1);", expected: 2 },
    ]);
    expect(result.kind === "done" && result.tests[0]).toEqual({
      pass: false,
      error: expect.stringContaining("did not finish within 0.5 seconds"),
    });
    expect(result.kind === "done" && result.tests[1].pass).toBe(true);
    expect(Date.now() - started).toBeLessThan(1500);
  });

  it("gives tests a fake clock for timers and Date.now, and removes it after each test", async () => {
    const result = await add(
      `function add(ms) { return new Promise((resolve) => setTimeout(() => resolve(Date.now()), ms)); }`,
      [
        {
          code: `clock.install();
                 const start = Date.now();
                 const p = add(1000);
                 const before = clock.pending();
                 await clock.tickAsync(1000);
                 return [before, (await p) - start, clock.pending()];`,
          expected: [1, 1000, 0],
        },
        {
          code: `clock.install();
                 const log = [];
                 setTimeout(() => log.push("b"), 20);
                 setTimeout(() => log.push("a"), 10);
                 const id = setInterval(() => log.push("i"), 15);
                 clock.tick(31);
                 clearInterval(id);
                 clock.tick(100);
                 return log;`,
          expected: ["a", "i", "b", "i"],
        },
        // The clock from the tests above is gone: real timers run again.
        { code: "return await new Promise((r) => setTimeout(() => r(Date.now() > 1767225600000 + 1e9), 5));", expected: true },
      ],
    );
    expect(result.kind === "done" && result.tests.map((t) => t.pass)).toEqual([true, true, true]);
  });

  it("does not give the clock to learner code", async () => {
    const result = await add("function add() { return typeof clock; }", [{ code: "return add();", expected: "undefined" }]);
    expect(result.kind === "done" && result.tests[0].pass).toBe(true);
  });

  it("keeps working while a test replaces Promise.race and Promise.all", async () => {
    const result = await add("async function add(a, b) { return a + b; }", [
      {
        code: `const saved = [Promise.race, Promise.all];
               Promise.race = Promise.all = () => Promise.resolve("built-in used");
               try {
                 return await add(2, 3);
               } finally {
                 [Promise.race, Promise.all] = saved;
               }`,
        expected: 5,
      },
    ]);
    expect(result.kind === "done" && result.tests[0].pass).toBe(true);
  });
});
