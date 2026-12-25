import { beforeAll, describe, expect, it } from "vitest";
import { questions } from "./questions";

// Runs every JavaScript question's code exactly as written and compares what it prints with the
// stated output. A browser DOM (jsdom) is available, for the DOM, events and storage station.
// It is set up inside the test with a generous timeout: on a busy machine jsdom can take longer
// to start than Vitest allows a worker to start.

type Win = Window & typeof globalThis;
let win: Win;

beforeAll(async () => {
  // @ts-expect-error -- jsdom ships no type declarations; this test only needs its window.
  const { JSDOM } = (await import("jsdom")) as { JSDOM: new (html: string, options: { url: string }) => { window: Win } };
  win = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" }).window;
}, 180_000);

/**
 * Logged values must be primitives: browsers and Node print objects and arrays differently, so
 * a sample logs `JSON.stringify(value)` or a property instead, and the stated output stays exact.
 */
function line(args: unknown[]): string {
  return args
    .map((a) => {
      if (a !== null && (typeof a === "object" || typeof a === "function")) {
        throw new Error(`a sample logged a ${Array.isArray(a) ? "array" : typeof a}; log a primitive or JSON.stringify it`);
      }
      if (Object.is(a, -0)) throw new Error("a sample logged -0, which consoles print differently");
      return String(a);
    })
    .join(" ");
}

/** Runs a sample with a recording console, then waits for its timers and promises. */
async function runSample(source: string): Promise<string> {
  const lines: string[] = [];
  const problems: unknown[] = [];
  const fakeConsole = { log: (...args: unknown[]) => lines.push(line(args)) };
  win.document.body.innerHTML = "";
  win.localStorage.clear();
  win.sessionStorage.clear();
  const onRejection = (reason: unknown) => problems.push(reason);
  process.on("unhandledRejection", onRejection);
  try {
    const globals = {
      console: fakeConsole,
      window: win,
      document: win.document,
      localStorage: win.localStorage,
      sessionStorage: win.sessionStorage,
      Event: win.Event,
      CustomEvent: win.CustomEvent,
      MouseEvent: win.MouseEvent,
      KeyboardEvent: win.KeyboardEvent,
      HTMLElement: win.HTMLElement,
      AbortController: win.AbortController,
      structuredClone,
    };
    new Function(...Object.keys(globals), source)(...Object.values(globals));
    await new Promise((resolve) => setTimeout(resolve, 150));
  } finally {
    process.off("unhandledRejection", onRejection);
  }
  if (problems.length) throw new Error(`unhandled rejection in the sample: ${String(problems[0])}`);
  return lines.join("\n");
}

describe("every JavaScript question prints exactly its stated output", () => {
  for (const q of questions.filter((q) => q.code.language === "js")) {
    it(q.id, async () => {
      expect(await runSample(q.code.source)).toBe(q.output);
    });
  }
});

describe("the sample runner itself", () => {
  it("refuses to compare logged objects", async () => {
    await expect(runSample("console.log([1, 2]);")).rejects.toThrow(/logged a array/);
  });
  it("waits for timers and promises", async () => {
    expect(await runSample("setTimeout(() => console.log('b'), 20); Promise.resolve().then(() => console.log('a'));")).toBe("a\nb");
  });
  it("gives samples a DOM and storage", async () => {
    expect(await runSample("localStorage.setItem('n', 1); document.body.innerHTML = '<p>hi</p>'; console.log(typeof localStorage.getItem('n'), document.querySelector('p').textContent);")).toBe("string hi");
  });
});
