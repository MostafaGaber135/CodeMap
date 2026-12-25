import { describe, expect, it } from "vitest";
import { MAX_LOG_LINES } from "./harness";
import { loadHarness } from "./harness.node";

const runSuite = loadHarness();
const add = (code: string, tests: { code: string; expected: unknown }[]) =>
  runSuite({ code, functionName: "add", tests });

describe("code runner harness", () => {
  it("passes and fails tests by comparing JSON values", () => {
    const result = add("function add(a, b) { return a + b; }", [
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

  it("does not count extra keys, undefined or wrong order as equal", () => {
    const result = add("function add() { return globalThis.__value; }", [
      { code: "return { a: 1, b: undefined };", expected: { a: 1 } },
      { code: "return [2, 1];", expected: [1, 2] },
      { code: "return undefined;", expected: null },
      { code: "return '1';", expected: 1 },
    ]);
    expect(result.kind === "done" && result.tests.map((t) => t.pass)).toEqual([false, false, false, false]);
  });

  it("reports an error thrown inside one test, and keeps running the others", () => {
    const result = add("function add(a) { if (a === 0) throw new TypeError('zero'); return a; }", [
      { code: "return add(0);", expected: 0 },
      { code: "return add(5);", expected: 5 },
    ]);
    expect(result.kind === "done" && result.tests).toEqual([
      { pass: false, error: "TypeError: zero" },
      { pass: true, actual: "5" },
    ]);
  });

  it("reports code that does not compile", () => {
    const result = add("function add(a, b) { return a + ; }", [{ code: "return add(1, 2);", expected: 3 }]);
    expect(result.kind).toBe("compile-error");
    expect(result.kind === "compile-error" && result.error).toMatch(/^SyntaxError/);
  });

  it("reports a missing or renamed function", () => {
    expect(add("function sum(a, b) { return a + b; }", []).kind).toBe("missing-function");
    expect(add("const add = 5;", []).kind).toBe("missing-function");
  });

  it("captures console output, formatted, and caps it", () => {
    const result = add(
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

  it("keeps its own helpers out of reach of learner code", () => {
    // If learner code could replace the comparison helper, it could fake a pass.
    const result = add(
      `var sameJson = () => true; globalThis.sameJson = () => true;
       function add() { return "wrong"; }`,
      [{ code: "return add();", expected: 1 }]
    );
    expect(result.kind === "done" && result.tests[0].pass).toBe(false);
  });

  it("restores console after the run, even when the code throws", () => {
    const run = loadHarness();
    run({ code: "throw new Error('boom')", functionName: "f", tests: [] });
    const again = run({ code: "function f() { console.log('hi'); return 1; }", functionName: "f", tests: [{ code: "return f();", expected: 1 }] });
    expect(again.logs).toEqual(["hi"]);
  });
});
