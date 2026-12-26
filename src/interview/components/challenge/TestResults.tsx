"use client";

import { useTranslations } from "next-intl";
import type { Challenge, ChallengeTest } from "../../content";
import { useLocalized } from "../../i18n/use-localized";
import { formatJson } from "../../runner/format-json";
import type { RunResult, TestOutcome } from "../../runner/harness";
import { InlineText } from "../ui/RichText";
import { ChallengeNext } from "./ChallengeNext";

interface Props {
  challenge: Challenge;
  running: boolean;
  /** null before the first run, and while the tests run. */
  result: RunResult | null;
  headingRef: React.Ref<HTMLHeadingElement>;
}

/** The challenge's tests, with the outcome of the last run. */
export function TestResults({ challenge, running, result, headingRef }: Props) {
  const t = useTranslations("challenge");
  const outcomes = result?.kind === "done" ? result.tests : null;
  const passed = outcomes?.filter((r) => r.pass).length ?? 0;
  const allPassed = passed > 0 && passed === outcomes?.length;

  return (
    <section aria-labelledby="results-title" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="results-title" ref={headingRef} tabIndex={-1} className="text-lg font-bold">
          {t("results")}
        </h2>
        {outcomes ? (
          <span
            className={`rounded-full px-3 py-0.5 text-sm font-semibold ${
              allPassed ? "bg-known-soft text-known" : "bg-unknown-soft text-unknown"
            }`}
          >
            {t("summary", { passed, total: outcomes.length })}
          </span>
        ) : null}
      </div>

      <div role="status" aria-live="polite" className="mt-3">
        {running ? <p className="text-muted">{t("testsRunning")}</p> : <RunStatus result={result} functionName={challenge.functionName} />}
      </div>
      {allPassed ? <ChallengeNext challenge={challenge} /> : null}

      <ol className="mt-4 divide-y divide-line">
        {challenge.tests.map((test, i) => (
          <TestRow key={i} test={test} outcome={outcomes?.[i]} />
        ))}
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
  );
}

/** One sentence about the run as a whole. When some tests failed, the rows below say which. */
function RunStatus({ result, functionName }: { result: RunResult | null; functionName: string }) {
  const t = useTranslations("challenge");
  if (!result) return <p className="text-muted">{t("notRunYet")}</p>;
  switch (result.kind) {
    case "timeout":
      return <Problem>{t("timeout")}</Problem>;
    case "compile-error":
      return <Problem error={result.error}>{t("compileError")}</Problem>;
    case "missing-function":
      return (
        <Problem>
          <InlineText text={t("missingFunction", { name: functionName })} />
        </Problem>
      );
    case "sandbox-error":
      return <Problem error={result.error}>{t("sandboxError")}</Problem>;
    case "done":
      return result.tests.every((r) => r.pass) ? <p className="font-semibold text-known">{t("allPassed")}</p> : null;
  }
}

function Problem({ children, error }: { children: React.ReactNode; error?: string }) {
  return (
    <div className="rounded-xl bg-unknown-soft px-4 py-3 text-unknown">
      {children}
      {error !== undefined ? (
        <code dir="ltr" className="mt-2 block font-mono text-sm">
          {error}
        </code>
      ) : null}
    </div>
  );
}

function TestRow({ test, outcome }: { test: ChallengeTest; outcome: TestOutcome | undefined }) {
  const t = useTranslations("challenge");
  const text = useLocalized();
  return (
    <li className="pt-3 last:-mb-3">
      <div className="flex items-start gap-3">
        <TestIcon outcome={outcome} />
        <div className="min-w-0 flex-1">
          <p className="font-medium">
            <span className="sr-only">{outcome ? `${outcome.pass ? t("passed") : t("failed")}: ` : ""}</span>
            <InlineText text={text(test.name)} />
          </p>
          <details>
            <summary className="cursor-pointer py-3 text-sm text-muted hover:text-ink">
              {t("expected")}: <code dir="ltr" className="code-inline code-wrap">{formatJson(test.expected)}</code>
            </summary>
            <pre dir="ltr" className="code-block mb-3 overflow-x-auto rounded-lg px-3 py-2 text-[0.82rem]">
              <code>{test.code}</code>
            </pre>
          </details>
          {outcome && !outcome.pass ? (
            <p className="pb-3 text-sm text-unknown">
              {outcome.error ? `${t("threw")}: ` : `${t("actual")}: `}
              <code dir="ltr" className="code-inline code-wrap">
                {outcome.error ?? outcome.actual}
              </code>
            </p>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function TestIcon({ outcome }: { outcome: TestOutcome | undefined }) {
  if (!outcome) {
    return <span aria-hidden="true" className="mt-1.5 size-5 shrink-0 rounded-full border-2 border-line" />;
  }
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`mt-1.5 size-5 shrink-0 ${outcome.pass ? "text-known" : "text-unknown"}`}>
      <circle cx="10" cy="10" r="10" fill="currentColor" />
      {outcome.pass ? (
        <path d="M6 10.3l2.6 2.6L14 7.4" fill="none" stroke="var(--surface)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M7 7l6 6M13 7l-6 6" fill="none" stroke="var(--surface)" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}
