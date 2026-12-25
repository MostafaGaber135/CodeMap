// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import * as React from "react";
import * as JsxRuntime from "react/jsx-runtime";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { transform } from "sucrase";
import { getQuestion } from "./index";

// Runs the React questions' code exactly as written in the content, and checks the stated output
// plus the claims the answers make.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Compiles a JSX module and returns its exports. `extra` is appended, e.g. to export a component. */
function loadModule(source: string, log: (line: string) => void, extra = "") {
  const { code } = transform(source + extra, { transforms: ["jsx", "imports"], jsxRuntime: "automatic", production: true });
  const mod = { exports: {} as Record<string, unknown> };
  const require = (name: string) => {
    if (name === "react") return React;
    if (name === "react/jsx-runtime") return JsxRuntime;
    throw new Error(`Unexpected import: ${name}`);
  };
  const fakeConsole = { log: (...args: unknown[]) => log(args.map(String).join(" ")) };
  new Function("require", "module", "exports", "console", code)(require, mod, mod.exports, fakeConsole);
  return mod.exports;
}

let root: Root | null = null;
let container: HTMLDivElement | null = null;
function mount() {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  return { root, container };
}
function unmount() {
  act(() => root?.unmount());
  root = null;
}
afterEach(() => {
  unmount();
  container?.remove();
  container = null;
});

describe("react-batched-updates", () => {
  const q = getQuestion("react-batched-updates")!;

  it("shows the stated output after one click", () => {
    const Counter = loadModule(q.code.source, () => {}).default as React.FC;
    const { root, container } = mount();
    act(() => root.render(React.createElement(Counter)));
    act(() => container.querySelector("button")!.click());
    expect(container.textContent).toBe(q.output);
  });

  it("the fix in the answer, setCount(c => c + 1), gives 3", () => {
    const fixed = q.code.source.replaceAll("setCount(count + 1)", "setCount(c => c + 1)");
    expect(q.answer.short.ar).toContain("setCount(c => c + 1)");
    const Counter = loadModule(fixed, () => {}).default as React.FC;
    const { root, container } = mount();
    act(() => root.render(React.createElement(Counter)));
    act(() => container.querySelector("button")!.click());
    expect(container.textContent).toBe("3");
  });
});

describe("react-effect-cleanup", () => {
  const q = getQuestion("react-effect-cleanup")!;
  const load = (log: (l: string) => void) =>
    loadModule(q.code.source, log, "\nmodule.exports.Chat = Chat;").Chat as React.FC<{ roomId: string }>;

  it("prints the stated output: render, change roomId, unmount", () => {
    const lines: string[] = [];
    const Chat = load((l) => lines.push(l));
    const { root } = mount();
    act(() => root.render(React.createElement(Chat, { roomId: "general" })));
    act(() => root.render(React.createElement(Chat, { roomId: "jobs" })));
    unmount();
    expect(lines.join("\n")).toBe(q.output);
  });

  it("the StrictMode claim in the answer is true in development", () => {
    const lines: string[] = [];
    const Chat = load((l) => lines.push(l));
    const { root } = mount();
    act(() => root.render(React.createElement(React.StrictMode, null, React.createElement(Chat, { roomId: "general" }))));
    expect(lines).toEqual(["connect general", "disconnect general", "connect general"]);
  });
});
