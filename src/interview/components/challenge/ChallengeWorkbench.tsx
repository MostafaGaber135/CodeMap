"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { Challenge } from "../../content";
import type { RunResult } from "../../runner/harness";
import { runInSandbox } from "../../runner/sandbox";
import { markChallenge } from "../../storage/actions";
import { CodeBlock } from "../ui/CodeBlock";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { buttonDanger, buttonPrimary, linkQuiet } from "../ui/styles";
import { ChallengeHelp } from "./ChallengeHelp";
import { TestResults } from "./TestResults";
import { useChallengeCode } from "./use-challenge-code";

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

/** Write the code, run it against the tests, see the results, and get help. */
export function ChallengeWorkbench({ challenge, solution }: Props) {
  const t = useTranslations("challenge");
  const { code, change, saveNow, reset } = useChallengeCode(challenge);
  const [resetKey, setResetKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const runBar = useRef<HTMLDivElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const resetDialog = useRef<HTMLDialogElement>(null);

  async function run() {
    if (running || code === null) return;
    setRunning(true);
    setResult(null);
    saveNow(code);
    const outcome = await runInSandbox({
      code,
      functionName: challenge.functionName,
      tests: challenge.tests.map((test) => ({ code: test.code, expected: test.expected })),
    });
    setResult(outcome);
    setRunning(false);
    if (outcome.kind === "done") markChallenge(challenge.id, outcome.tests.every((r) => r.pass));
    resultsHeading.current?.focus();
  }

  function startAgain() {
    reset();
    setResult(null);
    setResetKey((k) => k + 1);
  }

  return (
    <div className="min-w-0 space-y-6">
      <div className="group/editor">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-muted">{t("editorHeading")}</span>
          <span className="text-xs text-muted pointer-coarse:hidden">{t("editorHint")}</span>
        </div>
        {code === null ? (
          <CodeBlock source={challenge.starter} language="js" className="min-h-[16rem]" />
        ) : (
          <CodeEditor
            initialValue={code}
            resetKey={resetKey}
            label={t("editorLabel", { name: challenge.functionName })}
            coveredBy={runBar}
            onChange={change}
            onRun={run}
          />
        )}
        {/* While code is typed, this bar stays in view, above a phone's keyboard. */}
        <div
          ref={runBar}
          className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 bg-bg py-2 group-focus-within/editor:sticky group-focus-within/editor:bottom-[max(var(--keyboard),var(--safe-bottom))] group-focus-within/editor:z-10"
        >
          <button
            type="button"
            // Without this, pressing the button first closes the keyboard, and the button moves away.
            onMouseDown={(e) => e.preventDefault()}
            onClick={run}
            disabled={running || code === null}
            className={`${buttonPrimary} px-7`}
          >
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true" fill="currentColor">
              <path d="M6 4.5v11l9-5.5-9-5.5Z" />
            </svg>
            {running ? t("running") : t("run")}
          </button>
          <kbd dir="ltr" className="rounded-md border border-line px-2 py-0.5 font-mono text-xs text-muted max-sm:hidden pointer-coarse:hidden">
            {t("runShortcut")}
          </kbd>
          {/* Not next to the keyboard: there it needs a second row, and it throws the code away. Only while
              the code has the focus: hiding it for its own focus would swallow the press. */}
          <button type="button" onClick={() => resetDialog.current?.showModal()} disabled={running} className={`${linkQuiet} ms-auto text-sm font-medium max-sm:group-has-[.cm-content:focus]/editor:hidden`}>
            {t("reset")}
          </button>
        </div>
      </div>
      <ConfirmDialog ref={resetDialog} title={t("resetTitle")} body={t("resetBody")} cancel={t("resetCancel")}>
        <button type="button" onClick={startAgain} className={buttonDanger}>
          {t("resetConfirm")}
        </button>
      </ConfirmDialog>
      <p className="text-sm text-muted">{t("isolation")}</p>

      <TestResults challenge={challenge} running={running} result={result} headingRef={resultsHeading} />
      <ChallengeHelp hint={challenge.hint} solution={solution} />
    </div>
  );
}
