import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import * as React from "react";
import * as JsxRuntime from "react/jsx-runtime";
import { act } from "react";
import type { Root, RootOptions } from "react-dom/client";
import { transform } from "sucrase";
import { questions } from "./questions";
import type { Question } from "./types";

// Runs every React question's code exactly as written, repeats what its prompt describes (render,
// click, type, change a prop, wait), and compares the result with the stated output. Below that,
// a few tests check claims the answers make, such as "this fix gives 3".
//
// A browser DOM (jsdom) is set up here, inside the test with a generous timeout, rather than as
// the file's test environment: on a busy machine jsdom can take longer to start than Vitest
// allows a worker to start. react-dom is imported after the DOM exists, as in a browser.
let createRoot: typeof import("react-dom/client").createRoot;
let win: Window & typeof globalThis;
beforeAll(async () => {
  // @ts-expect-error -- jsdom ships no type declarations; this test only needs its window.
  const { JSDOM } = (await import("jsdom")) as { JSDOM: new (html: string, options: { url: string }) => { window: Window } };
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" });
  const g = globalThis as Record<string, unknown>;
  for (const key of Object.getOwnPropertyNames(dom.window)) {
    if (!(key in g)) g[key] = (dom.window as unknown as Record<string, unknown>)[key];
  }
  g.window = dom.window;
  g.document = dom.window.document;
  win = dom.window as Window & typeof globalThis;
  ({ createRoot } = await import("react-dom/client"));
}, 180_000);

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// ---- Helpers ---------------------------------------------------------------------------------

/** Compiles a JSX module and returns its exports. `extra` is appended, e.g. to export a component. */
function loadModule(source: string, log: (line: string) => void = () => {}, extra = "") {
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

/** Loads a sample and records what it logs. */
function load(source: string, extra = "") {
  const lines: string[] = [];
  const exports = loadModule(source, (l) => lines.push(l), extra);
  return { exports, lines, Default: exports.default as React.FC<Record<string, unknown>> };
}

let root: Root | null = null;
let container: HTMLDivElement | null = null;
function mount(options?: RootOptions) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container, options);
  return { root, container };
}
function render(element: React.ReactElement) {
  act(() => root!.render(element));
}
function unmount() {
  if (root) act(() => root!.unmount());
  root = null;
}
afterEach(() => {
  unmount();
  container?.remove();
  container = null;
  vi.restoreAllMocks();
});

const h = React.createElement;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
async function wait(ms: number) {
  await act(async () => {
    await sleep(ms);
  });
}
function $(selector: string): HTMLElement {
  const el = container!.querySelector<HTMLElement>(selector);
  if (!el) throw new Error(`Nothing matches ${selector}`);
  return el;
}
function $$(selector: string): HTMLElement[] {
  return Array.from(container!.querySelectorAll<HTMLElement>(selector));
}
function button(text: string): HTMLButtonElement {
  const found = $$("button").find((b) => b.textContent === text || b.textContent?.startsWith(text));
  if (!found) throw new Error(`No button "${text}"`);
  return found as HTMLButtonElement;
}
function click(el: HTMLElement) {
  act(() => el.click());
}
/** Types into an input the way a browser does: sets the value, then fires an input event. */
function type(input: HTMLElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value")!.set!;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new win.Event("input", { bubbles: true }));
  });
}
const texts = (els: HTMLElement[]) => els.map((e) => e.textContent ?? "").join("\n");
const q = (id: string) => {
  const found = questions.find((x) => x.id === id);
  if (!found) throw new Error(`No question ${id}`);
  return found;
};

// ---- One scenario per question: what the prompt describes -----------------------------------

type Scenario = (question: Question) => Promise<string> | string;

const scenarios: Record<string, Scenario> = {
  "react-props-children": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    return texts($$("h2, p"));
  },

  "react-index-key": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    click($$("li button")[0]); // + next to Sara
    click(button("Add Lina"));
    return texts($$("li span"));
  },

  "react-and-zero": ({ code }) => {
    mount();
    render(h(load(code.source).Default, { messages: [] }));
    return Array.from($("div").childNodes).map((n) => n.textContent).join("\n");
  },

  "react-nested-component": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    click(button("Clicked"));
    click(button("Clicked"));
    const afterClicks = button("Clicked").textContent;
    type($("input"), "a");
    return `${afterClicks}\n${button("Clicked").textContent}`;
  },

  "react-lifting-state": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    const returns = $$("section").find((s) => s.querySelector("h3")?.textContent === "Returns")!;
    click(returns.querySelector("button")!);
    return $$("section")
      .map((s) => `${s.querySelector("h3")!.textContent}: ${s.querySelector("p, button")!.textContent}`)
      .join("\n");
  },

  "react-batched-updates": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    click($("button"));
    return container!.textContent ?? "";
  },

  "react-mutate-state": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    click(button("Add"));
    return $("p").textContent ?? "";
  },

  "react-replace-object": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    click(button("Move"));
    return $("p").textContent ?? "";
  },

  "react-state-from-props": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    click(button("Sale"));
    return $("p").textContent ?? "";
  },

  "react-reset-with-key": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    for (const input of $$("input")) type(input, "Hi");
    click(button("Switch"));
    const [first, second] = $$("input") as HTMLInputElement[];
    expect(texts($$("label"))).toBe("To Omar: \nTo Omar: ");
    return `first field: ${JSON.stringify(first.value)}\nsecond field: ${JSON.stringify(second.value)}`;
  },

  "react-effect-cleanup": ({ code }) => {
    const { exports, lines } = load(code.source, "\nmodule.exports.Chat = Chat;");
    const Chat = exports.Chat as React.FC<{ roomId: string }>;
    mount();
    render(h(Chat, { roomId: "general" }));
    render(h(Chat, { roomId: "jobs" }));
    unmount();
    return lines.join("\n");
  },

  "react-effect-deps": ({ code }) => {
    const { Default, lines } = load(code.source);
    mount();
    render(h(Default));
    click(button("+1"));
    type($("input"), "a");
    return lines.join("\n");
  },

  "react-object-dependency": ({ code }) => {
    const { exports, lines } = load(code.source, "\nmodule.exports.Chat = Chat;");
    mount();
    render(h(exports.Chat as React.FC<{ roomId: string }>, { roomId: "general" }));
    type($("input"), "h");
    return lines.join("\n");
  },

  "react-fetch-race": async ({ code }) => {
    const Profile = load(code.source).exports.Profile as React.FC<{ userId: number }>;
    mount();
    render(h(Profile, { userId: 1 }));
    render(h(Profile, { userId: 2 }));
    await wait(120);
    return $("p").textContent ?? "";
  },

  "react-derived-in-effect": ({ code }) => {
    const { Default, lines } = load(code.source);
    mount();
    render(h(Default));
    return lines.join("\n");
  },

  "react-ref-vs-state": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    for (let i = 0; i < 3; i++) click(button("Ref +1"));
    const afterRef = $("p").textContent;
    click(button("State +1"));
    return `${afterRef}\n${$("p").textContent}`;
  },

  "react-memo-callback": ({ code }) => {
    const { Default, lines } = load(code.source);
    mount();
    render(h(Default));
    click(button("Count"));
    return lines.join("\n");
  },

  "react-usememo": ({ code }) => {
    const { Default, lines } = load(code.source);
    mount();
    render(h(Default));
    click(button("Theme"));
    type($("input"), "a"); // one letter at a time, as a person types
    type($("input"), "an");
    expect($("p").textContent).toBe("banana");
    return lines.join("\n");
  },

  "react-custom-hook": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    click(button("Wi-Fi"));
    return texts($$("button"));
  },

  "react-rules-of-hooks": ({ code }) => {
    const Profile = load(code.source).Default;
    const errors: unknown[] = [];
    vi.spyOn(console, "error").mockImplementation(() => {}); // React's own hook-order warning
    mount({ onUncaughtError: (error) => errors.push(error) });
    render(h(Profile, { showBio: false }));
    try {
      render(h(Profile, { showBio: true }));
    } catch (error) {
      errors.push(error);
    }
    expect(errors.length).toBeGreaterThan(0);
    return (errors[0] as Error).message;
  },

  "react-context-default": ({ code }) => {
    mount();
    render(h(load(code.source).Default));
    return texts($$("p"));
  },

  "react-context-rerender": ({ code }) => {
    const { Default, lines } = load(code.source);
    mount();
    render(h(Default));
    click(button("Clicked"));
    return lines.join("\n");
  },

  "react-controlled-input": ({ code }) => {
    vi.spyOn(console, "error").mockImplementation(() => {}); // the missing-onChange warning
    mount();
    render(h(load(code.source).Default));
    type($("input"), "Omar");
    return `field: ${JSON.stringify(($("input") as HTMLInputElement).value)}\n${$("p").textContent}`;
  },

  "react-server-state": async ({ code }) => {
    const UserCard = load(code.source).Default;
    const seen: string[] = [];
    mount();
    render(h(UserCard, { id: 1 }));
    seen.push($("p").textContent ?? "");
    await wait(60);
    seen.push($("p").textContent ?? "");
    render(h(UserCard, { id: 0 }));
    seen.push($("p").textContent ?? "");
    await wait(60);
    seen.push($("p").textContent ?? "");
    return seen.join("\n");
  },
};

describe("every React question shows exactly its stated output", () => {
  const reactQuestions = questions.filter((x) => x.code.language === "jsx");

  it("every React question has a scenario, and every scenario a question", () => {
    expect(reactQuestions.map((x) => x.id).sort()).toEqual(Object.keys(scenarios).sort());
  });

  for (const question of reactQuestions) {
    it(question.id, async () => {
      const scenario = scenarios[question.id];
      expect(scenario).toBeDefined();
      expect(await scenario(question)).toBe(question.output);
    });
  }
});

// ---- Claims the answers make ----------------------------------------------------------------

/** Replaces exactly one occurrence, so a claim test breaks loudly if the sample changes. */
function patch(source: string, from: string, to: string) {
  expect(source.split(from).length - 1).toBe(1);
  return source.replace(from, to);
}

describe("claims in the answers", () => {
  it("react-batched-updates: the fix, setCount(c => c + 1), gives 3", () => {
    const question = q("react-batched-updates");
    expect(question.answer.short.ar).toContain("setCount(c => c + 1)");
    const fixed = question.code.source.replaceAll("setCount(count + 1)", "setCount(c => c + 1)");
    mount();
    render(h(load(fixed).Default));
    click($("button"));
    expect(container!.textContent).toBe("3");
  });

  it("react-effect-cleanup: StrictMode runs effect, cleanup, effect on the first render", () => {
    const { exports, lines } = load(q("react-effect-cleanup").code.source, "\nmodule.exports.Chat = Chat;");
    mount();
    render(h(React.StrictMode, null, h(exports.Chat as React.FC<{ roomId: string }>, { roomId: "general" })));
    expect(lines).toEqual(["connect general", "disconnect general", "connect general"]);
  });

  it("react-index-key: a stable key keeps the like with Sara", () => {
    const fixed = patch(q("react-index-key").code.source, "key={index}", "key={name}");
    mount();
    render(h(load(fixed).Default));
    click($$("li button")[0]);
    click(button("Add Lina"));
    expect(texts($$("li span"))).toBe("Lina: 0\nSara: 1\nOmar: 0");
  });

  it("react-and-zero: a boolean condition shows nothing for an empty list", () => {
    const fixed = patch(q("react-and-zero").code.source, "{messages.length &&", "{messages.length > 0 &&");
    mount();
    render(h(load(fixed).Default, { messages: [] }));
    expect(container!.textContent).toBe("Inbox");
  });

  it("react-props-children: null does not use the default value", () => {
    mount();
    const source = q("react-props-children").code.source.replace('<Card title="Profile">', "<Card title={null}>");
    render(h(load(source).Default));
    expect($$("h2")[0].textContent).toBe("");
  });

  it("react-mutate-state: a new array updates the screen", () => {
    const fixed = patch(
      q("react-mutate-state").code.source,
      'todos.push("Practise");\n    setTodos(todos);',
      'setTodos([...todos, "Practise"]);',
    );
    mount();
    render(h(load(fixed).Default));
    click(button("Add"));
    expect($("p").textContent).toBe("3 todos");
  });

  it("react-replace-object: spreading the old object keeps the name", () => {
    const fixed = patch(q("react-replace-object").code.source, 'setUser({ city: "Giza" })', 'setUser({ ...user, city: "Giza" })');
    mount();
    render(h(load(fixed).Default));
    click(button("Move"));
    expect($("p").textContent).toBe("Name: Sara, city: Giza");
  });

  it("react-state-from-props: using the prop directly shows the new price", () => {
    const fixed = patch(
      q("react-state-from-props").code.source,
      "const [value] = useState(amount);\n  return <p>Price: {value}</p>;",
      "return <p>Price: {amount}</p>;",
    );
    mount();
    render(h(load(fixed).Default));
    click(button("Sale"));
    expect($("p").textContent).toBe("Price: 80");
  });

  it("react-effect-deps: StrictMode runs every effect twice on the first render", () => {
    const { Default, lines } = load(q("react-effect-deps").code.source);
    mount();
    render(h(React.StrictMode, null, h(Default)));
    expect(lines).toEqual(["every render", "first render only", "count is 0", "every render", "first render only", "count is 0"]);
  });

  it("react-object-dependency: creating the object inside the effect stops the reconnects", () => {
    const fixed = patch(
      q("react-object-dependency").code.source,
      "  const options = { roomId, retry: true };\n\n  useEffect(() => {\n",
      "  useEffect(() => {\n    const options = { roomId, retry: true };\n",
    ).replace("}, [options]);", "}, [roomId]);");
    const { exports, lines } = load(fixed, "\nmodule.exports.Chat = Chat;");
    mount();
    render(h(exports.Chat as React.FC<{ roomId: string }>, { roomId: "general" }));
    type($("input"), "h");
    expect(lines).toEqual(["connect general"]);
  });

  it("react-fetch-race: the ignore flag in the cleanup shows the right user", async () => {
    const fixed = patch(
      q("react-fetch-race").code.source,
      "    fetchUser(userId).then((user) => setName(user.name));\n  }, [userId]);",
      "    let ignore = false;\n    fetchUser(userId).then((user) => {\n      if (!ignore) setName(user.name);\n    });\n    return () => {\n      ignore = true;\n    };\n  }, [userId]);",
    );
    const Profile = load(fixed).exports.Profile as React.FC<{ userId: number }>;
    mount();
    render(h(Profile, { userId: 1 }));
    render(h(Profile, { userId: 2 }));
    await wait(120);
    expect($("p").textContent).toBe("Omar");
  });

  it("react-derived-in-effect: computing during render needs one render", () => {
    const fixed = patch(
      q("react-derived-in-effect").code.source,
      '  const [fullName, setFullName] = useState("");\n\n  useEffect(() => {\n    setFullName(first + " " + last);\n  }, [first, last]);\n',
      '  const fullName = first + " " + last;\n',
    );
    const { Default, lines } = load(fixed);
    mount();
    render(h(Default));
    expect(lines).toEqual(['render with "Sara Ali"']);
  });

  it("react-memo-callback: without memo, both children re-render", () => {
    const fixed = patch(
      q("react-memo-callback").code.source,
      "const Child = memo(function Child({ label, onClick }) {",
      "const Child = (function Child({ label, onClick }) {",
    );
    const { Default, lines } = load(fixed);
    mount();
    render(h(Default));
    click(button("Count"));
    expect(lines).toEqual(["render inline", "render stable", "render inline", "render stable"]);
  });

  it("react-usememo: StrictMode calls the memo function twice", () => {
    const { Default, lines } = load(q("react-usememo").code.source);
    mount();
    render(h(React.StrictMode, null, h(Default)));
    expect(lines).toEqual(['filtering for ""', 'filtering for ""']);
  });

  it("react-memo-callback: StrictMode logs every render twice", () => {
    const { Default, lines } = load(q("react-memo-callback").code.source);
    mount();
    render(h(React.StrictMode, null, h(Default)));
    click(button("Count"));
    expect(lines).toEqual(["render inline", "render inline", "render stable", "render stable", "render inline", "render inline"]);
  });

  it("react-context-rerender: StrictMode logs every render twice", () => {
    const { Default, lines } = load(q("react-context-rerender").code.source);
    mount();
    render(h(React.StrictMode, null, h(Default)));
    click(button("Clicked"));
    expect(lines).toEqual(["Avatar render", "Avatar render", "Avatar render", "Avatar render"]);
  });

  it("react-rules-of-hooks: the hook at the top works with both values", () => {
    const fixed = patch(
      q("react-rules-of-hooks").code.source,
      '  if (showBio) {\n    const [bio] = useState("Frontend developer");\n',
      '  const [bio] = useState("Frontend developer");\n  if (showBio) {\n',
    );
    const Profile = load(fixed).Default;
    mount();
    render(h(Profile, { showBio: false }));
    render(h(Profile, { showBio: true }));
    expect($("p").textContent).toBe("Sara: Frontend developer");
  });

  it("react-context-default: the older Provider syntax still works", () => {
    const source = q("react-context-default")
      .code.source.replaceAll("<ThemeContext value", "<ThemeContext.Provider value")
      .replaceAll("</ThemeContext>", "</ThemeContext.Provider>");
    mount();
    render(h(load(source).Default));
    expect(texts($$("p"))).toBe("light\ndark\nblue");
  });

  it("react-context-rerender: a memoized value stops the extra render", () => {
    const fixed = patch(
      q("react-context-rerender").code.source,
      "    <UserContext value={{ user }}>",
      "    <UserContext value={value}>",
    )
      .replace("const [count, setCount] = useState(0);", "const [count, setCount] = useState(0);\n  const value = useMemo(() => ({ user }), [user]);")
      .replace("import { createContext, memo, useContext, useState }", "import { createContext, memo, useContext, useMemo, useState }");
    const { Default, lines } = load(fixed);
    mount();
    render(h(Default));
    click(button("Clicked"));
    expect(lines).toEqual(["Avatar render"]);
  });

  it("react-controlled-input: onChange makes the field editable, and React warns without it", () => {
    const warnings: string[] = [];
    vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => void warnings.push(args.map(String).join(" ")));
    mount();
    render(h(load(q("react-controlled-input").code.source).Default));
    expect(warnings.join("\n")).toMatch(/without an `onChange` handler/);
    unmount();

    const fixed = patch(
      q("react-controlled-input").code.source,
      "<input value={name} />",
      "<input value={name} onChange={(e) => setName(e.target.value)} />",
    );
    mount();
    render(h(load(fixed).Default));
    type($("input"), "Omar");
    expect($("p").textContent).toBe("Hello Omar");
  });
});
