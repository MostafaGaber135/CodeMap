"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Challenge } from "../../content";
import type { RunResult } from "../../runner/harness";
import { runInSandbox } from "../../runner/sandbox";
import { markChallenge, saveChallengeCode } from "../../storage/actions";
import { useData, useIsClient } from "../../storage/store";
import { buttonPrimary, linkSecondary } from "../ui/styles";
import { CodeBlock } from "../ui/CodeBlock";
import { InlineText, RichText } from "../ui/RichText";

// CodeMirror only loads in the browser. Until then the starter code is shown read-only,
// at about the same height, so nothing jumps.
const CodeEditor = dynamic(() => import("./CodeEditor").then((m) => m.CodeEditor), {
  ssr: false,
  loading: () => null,
});

interface Props {
  challenge: Challenge;
  /** Server-rendered, highlighted solution. */
  solution: React.ReactNode;
}

export function ChallengeWorkbench({ challenge, solution }: Props) {
  const t = useTranslations("challenge");
  const locale = useLocale();
  const data = useData();
  // True only in the browser after hydration: saved code lives in the browser.
  const isClient = useIsClient();
  const [draft, setDraft] = useState<string | null>(null);
  const code = draft ?? (isClient ? (data.challenges[challenge.id]?.code ?? challenge.starter) : null);
  const [resetKey, setResetKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [help, setHelp] = useState<"none" | "hint" | "solution">("none");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const resultsRef = useRef<HTMLHeadingElement>(null);

  function onChange(value: string) {
    setDraft(value);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveChallengeCode(challenge.id, value), 400);
  }

  async function run() {
    if (running || code === null) return;
    setRunning(true);
    clearTimeout(saveTimer.current);
    saveChallengeCode(challenge.id, code);
    const outcome = await runInSandbox({
      code,
      functionName: challenge.functionName,
      tests: challenge.tests.map((test) => ({ code: test.code, expected: test.expected })),
    });
    setResult(outcome);
    setRunning(false);
    if (outcome.kind === "done") {
      markChallenge(challenge.id, outcome.tests.every((r) => r.pass));
    }
    resultsRef.current?.focus();
  }

  function reset() {
    if (!window.confirm(t("resetConfirm"))) return;
    clearTimeout(saveTimer.current);
    saveChallengeCode(challenge.id, challenge.starter);
    setDraft(challenge.starter);
    setResult(null);
    setResetKey((k) => k + 1);
  }

  const passedCount = result?.kind === "done" ? result.tests.filter((r) => r.pass).length : 0;

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-muted">{t("editorHeading")}</span>
          <span className="text-xs text-muted">{t("editorHint")}</span>
        </div>
        {code === null ? (
          <CodeBlock source={challenge.starter} language="js" className="min-h-[16rem]" />
        ) : (
          <CodeEditor
            initialValue={code}
            resetKey={resetKey}
            label={t("editorLabel", { name: challenge.functionName })}
            onChange={onChange}
            onRun={run}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="button"
          onClick={run}
          disabled={running || code === null}
          className={`${buttonPrimary} px-7`}
        >
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true" fill="currentColor">
            <path d="M6 4.5v11l9-5.5-9-5.5Z" />
          </svg>
          {running ? t("running") : t("run")}
        </button>
        <kbd dir="ltr" className="rounded-md border border-line px-2 py-0.5 font-mono text-xs text-muted">
          {t("runShortcut")}
        </kbd>
        <button type="button" onClick={reset} className="ms-auto text-sm font-medium text-muted underline underline-offset-4 hover:text-ink">
          {t("reset")}
        </button>
      </div>
      <p className="text-sm text-muted">{t("isolation")}</p>

      <section aria-labelledby="results-title" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="results-title" ref={resultsRef} tabIndex={-1} className="text-lg font-bold">
            {t("results")}
          </h2>
          {result?.kind === "done" ? (
            <span
              className={`rounded-full px-3 py-0.5 text-sm font-semibold ${
                passedCount === result.tests.length ? "bg-known-soft text-known" : "bg-unknown-soft text-unknown"
              }`}
            >
              {t("summary", { passed: passedCount, total: result.tests.length })}
            </span>
          ) : null}
        </div>

        <div role="status" aria-live="polite" className="mt-3">
          {result === null ? <p className="text-muted">{t("notRunYet")}</p> : null}
          {result?.kind === "timeout" ? <Problem>{t("timeout")}</Problem> : null}
          {result?.kind === "compile-error" ? (
            <Problem>
              {t("compileError")}
              <code dir="ltr" className="mt-2 block font-mono text-sm">
                {result.error}
              </code>
            </Problem>
          ) : null}
          {result?.kind === "missing-function" ? (
            <Problem>
              <InlineText text={t("missingFunction", { name: challenge.functionName })} />
            </Problem>
          ) : null}
          {result?.kind === "sandbox-error" ? (
            <Problem>
              {t("sandboxError")}
              <code dir="ltr" className="mt-2 block font-mono text-sm">
                {result.error}
              </code>
            </Problem>
          ) : null}
          {result?.kind === "done" && passedCount === result.tests.length ? (
            <p className="font-semibold text-known">{t("allPassed")}</p>
          ) : null}
        </div>

        <ol className="mt-4 divide-y divide-line">
          {challenge.tests.map((test, i) => {
            const r = result?.kind === "done" ? result.tests[i] : undefined;
            return (
              <li key={i} className="py-3">
                <div className="flex items-start gap-3">
                  <TestIcon state={r ? (r.pass ? "pass" : "fail") : "idle"} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      <span className="sr-only">{r ? (r.pass ? t("passed") : t("failed")) + ": " : ""}</span>
                      <InlineText text={test.name[locale]} />
                    </p>
                    <details className="group mt-1">
                      <summary className="cursor-pointer text-sm text-muted hover:text-ink">
                        {t("expected")}: <code dir="ltr" className="code-inline code-wrap">{formatJson(test.expected)}</code>
                      </summary>
                      <pre dir="ltr" className="code-block mt-2 overflow-x-auto rounded-lg px-3 py-2 text-[0.82rem]">
                        <code>{test.code}</code>
                      </pre>
                    </details>
                    {r && !r.pass ? (
                      <p className="mt-1 text-sm text-unknown">
                        {r.error ? `${t("threw")}: ` : `${t("actual")}: `}
                        <code dir="ltr" className="code-inline code-wrap">
                          {r.error ?? r.actual}
                        </code>
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {result && result.logs.length > 0 ? (
          <div className="mt-4">
            <h3 className="text-sm font-semibold text-muted">{t("consoleOutput")}</h3>
            <pre dir="ltr" className="code-block mt-2 max-h-56 overflow-auto rounded-lg px-3 py-2 text-[0.82rem]">
              <code>{result.logs.join("\n")}</code>
            </pre>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="help-title" className="rounded-2xl border border-dashed border-line p-4 sm:p-5">
        <h2 id="help-title" className="font-semibold">
          {t("stuckTitle")}
        </h2>
        {help === "none" ? (
          <button type="button" onClick={() => setHelp("hint")} className={`${linkSecondary} mt-2`}>
            {t("showHint")}
          </button>
        ) : (
          <div className="mt-3">
            <h3 className="text-sm font-semibold text-muted">{t("hintTitle")}</h3>
            <RichText text={challenge.hint[locale]} className="mt-1" />
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => setHelp((h) => (h === "solution" ? "hint" : "solution"))}
                aria-expanded={help === "solution"}
                className={linkSecondary}
              >
                {help === "solution" ? t("hideSolution") : t("showSolution")}
              </button>
              {help === "hint" ? <span className="text-sm text-muted">{t("solutionAfterHint")}</span> : null}
            </div>
          </div>
        )}
        <div hidden={help !== "solution"} className="mt-4">
          <h3 className="mb-2 text-sm font-semibold text-muted">{t("solutionTitle")}</h3>
          {solution}
        </div>
      </section>
    </div>
  );
}

/** JSON in the same style as the harness prints results: [1, 2], { a: 1 }. */
function formatJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(formatJson).join(", ")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value).map(([k, v]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${formatJson(v)}`);
    return entries.length ? `{ ${entries.join(", ")} }` : "{}";
  }
  return JSON.stringify(value);
}

function Problem({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl bg-unknown-soft px-4 py-3 text-unknown">{children}</div>;
}

function TestIcon({ state }: { state: "idle" | "pass" | "fail" }) {
  if (state === "idle") {
    return <span aria-hidden="true" className="mt-1.5 size-5 shrink-0 rounded-full border-2 border-line" />;
  }
  const pass = state === "pass";
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`mt-1.5 size-5 shrink-0 ${pass ? "text-known" : "text-unknown"}`}>
      <circle cx="10" cy="10" r="10" fill="currentColor" />
      {pass ? (
        <path d="M6 10.3l2.6 2.6L14 7.4" fill="none" stroke="var(--surface)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M7 7l6 6M13 7l-6 6" fill="none" stroke="var(--surface)" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}
