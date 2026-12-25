"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { getQuestion } from "../../content";
import { clock } from "../../i18n/format";
import { isExpired, remainingSeconds } from "../../logic/mock";
import { answerMock, finishMock, revealMockAnswer } from "../../storage/actions";
import type { MockAnswer, MockRecord, MockSession } from "../../storage/schema";
import { dataStore } from "../../storage/store";
import { AnswerPanel } from "../question/AnswerPanel";
import { QuestionPrompt } from "../question/QuestionPrompt";
import { buttonPrimary } from "../ui/styles";
import type { TimeUp } from "./MockSummary";

const LOW_TIME_SECONDS = 60;
const TICK_MS = 250;

type OnFinish = (result: MockRecord, timeUp: TimeUp) => void;

/** The running interview: one question at a time against the clock. */
export function MockRun({ session, onFinish }: { session: MockSession; onFinish: OnFinish }) {
  const t = useTranslations("mock");
  const tq = useTranslations("question");
  const remaining = useCountdown(session, onFinish);
  const question = getQuestion(session.questionIds[session.index]);
  if (!question) return null;

  function finishIfDone(result: MockRecord | null) {
    if (result) onFinish(result, null);
  }
  const respond = (value: MockAnswer) => finishIfDone(answerMock(value));

  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-12">
      <p role="status" aria-live="assertive" className="sr-only">
        {remaining <= LOW_TIME_SECONDS ? t("oneMinuteLeft") : ""}
      </p>
      <StatusBar session={session} remaining={remaining} />

      <div className="pt-8">
        <QuestionPrompt question={question} focus />

        {!session.revealed ? (
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" onClick={() => revealMockAnswer()} className={`${buttonPrimary} px-7`}>
              {tq("showAnswer")}
            </button>
            <button type="button" onClick={() => respond("skipped")} className="font-medium text-muted underline underline-offset-4 hover:text-ink">
              {t("skip")}
            </button>
          </div>
        ) : (
          <div className="mt-8">
            <AnswerPanel question={question} />
            <div className="mt-10 border-t border-line pt-8">
              <h2 className="text-lg font-bold">{tq("selfCheck")}</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={() => respond("known")} className="inline-flex min-h-12 items-center rounded-full border-2 border-known px-6 font-semibold text-known hover:bg-known-soft">
                  {tq("knew")}
                </button>
                <button type="button" onClick={() => respond("unknown")} className="inline-flex min-h-12 items-center rounded-full border-2 border-unknown px-6 font-semibold text-unknown hover:bg-unknown-soft">
                  {tq("didNotKnow")}
                </button>
              </div>
            </div>
          </div>
        )}

        <button type="button" onClick={() => finishIfDone(finishMock())} className="mt-12 text-sm font-medium text-muted underline underline-offset-4 hover:text-ink">
          {t("finishNow")}
        </button>
      </div>
    </div>
  );
}

/** Seconds left, updated as time passes. Ends the interview when the time is up. */
function useCountdown(session: MockSession, onFinish: OnFinish): number {
  const [now, setNow] = useState(() => Date.now());
  // The interval lives as long as the interview, so it calls the latest onFinish through a ref.
  const latestOnFinish = useRef(onFinish);
  useEffect(() => {
    latestOnFinish.current = onFinish;
  });

  useEffect(() => {
    const id = setInterval(() => {
      const tick = new Date();
      setNow(tick.getTime());
      const current = dataStore.getSnapshot().mockSession;
      if (!current || !isExpired(current, tick)) return;
      const result = finishMock(undefined, tick);
      if (result) latestOnFinish.current(result, "now");
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  return remainingSeconds(session, new Date(now));
}

/** Stays on top while scrolling: which question this is, and the time left. */
function StatusBar({ session, remaining }: { session: MockSession; remaining: number }) {
  const t = useTranslations("mock");
  const { index, questionIds } = session;
  return (
    <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-4 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
      <div className="min-w-0">
        <p className="text-sm font-semibold">{t("questionOf", { index: index + 1, total: questionIds.length })}</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5" aria-hidden="true">
          {questionIds.map((id, i) => (
            <span key={id} className={`h-1.5 w-6 rounded-full sm:w-8 ${i < index ? "bg-ink" : i === index ? "bg-js" : "bg-line"}`} />
          ))}
        </div>
      </div>
      <div className="shrink-0 text-end">
        <p className="text-xs text-muted">{t("timeLeft")}</p>
        <p role="timer" aria-live="off" dir="ltr" className={`font-mono text-2xl font-medium tabular-nums ${remaining <= LOW_TIME_SECONDS ? "text-unknown" : ""}`}>
          {clock(remaining)}
        </p>
      </div>
    </div>
  );
}
