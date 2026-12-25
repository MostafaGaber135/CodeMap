"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getQuestion, getTopic } from "../content";
import { MOCK_QUESTION_COUNT } from "../content/validate";
import { basePath, getDictionary } from "../i18n";
import { pickMockQuestions, weakTopics } from "../progress/derive";
import { progressStore, type MockAnswer, type MockResult } from "../progress/store";
import { AnswerPanel } from "./AnswerPanel";
import { CodeBlock } from "./CodeBlock";
import { InlineText } from "./RichText";
import { LineBadge } from "./bits";

export const MOCK_DURATION_SECONDS = 10 * 60;

type Phase =
  | { name: "intro" }
  | { name: "running"; ids: string[]; index: number; revealed: boolean; answers: Record<string, MockAnswer>; startedAt: number }
  | { name: "summary"; result: MockResult; timeUp: boolean };

function clock(seconds: number) {
  const s = Math.max(0, seconds);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function MockInterview() {
  const t = getDictionary();
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  const [now, setNow] = useState(() => Date.now());
  const headingRef = useRef<HTMLHeadingElement>(null);
  // The interval below reads the latest phase and finish() through these refs.
  const phaseRef = useRef(phase);
  const finishRef = useRef<typeof finish | null>(null);
  useEffect(() => {
    phaseRef.current = phase;
    finishRef.current = finish;
  });

  function finish(ids: string[], answers: Record<string, MockAnswer>, startedAt: number, timeUp: boolean) {
    const result: MockResult = {
      finishedAt: new Date().toISOString(),
      durationSeconds: Math.min(MOCK_DURATION_SECONDS, Math.round((Date.now() - startedAt) / 1000)),
      answers: ids.map((id) => ({ questionId: id, answer: answers[id] ?? "skipped" })),
    };
    progressStore.addMock(result);
    for (const a of result.answers) if (a.answer !== "skipped") progressStore.markQuestion(a.questionId, a.answer);
    setPhase({ name: "summary", result, timeUp });
  }

  // Tick while running, and finish the interview when the time is up.
  useEffect(() => {
    if (phase.name !== "running") return;
    const id = setInterval(() => {
      const ts = Date.now();
      setNow(ts);
      const p = phaseRef.current;
      if (p.name === "running" && ts - p.startedAt >= MOCK_DURATION_SECONDS * 1000) {
        finishRef.current?.(p.ids, p.answers, p.startedAt, true);
      }
    }, 250);
    return () => clearInterval(id);
  }, [phase.name]);

  const remaining =
    phase.name === "running" ? MOCK_DURATION_SECONDS - Math.floor((now - phase.startedAt) / 1000) : MOCK_DURATION_SECONDS;
  // Screen readers hear these once each: the text only changes at one minute and at the end.
  const announcement =
    phase.name === "summary" && phase.timeUp ? t.mock.timeUp : phase.name === "running" && remaining <= 60 ? t.mock.oneMinuteLeft : "";

  // Put focus on each new question, and on the summary.
  const focusKey = phase.name === "running" ? `q${phase.index}` : phase.name;
  useEffect(() => {
    if (phase.name !== "intro") headingRef.current?.focus();
  }, [focusKey, phase.name]);

  function start() {
    const ids = pickMockQuestions(progressStore.getSnapshot(), MOCK_QUESTION_COUNT);
    setNow(Date.now());
    setPhase({ name: "running", ids, index: 0, revealed: false, answers: {}, startedAt: Date.now() });
  }

  function answer(value: MockAnswer) {
    if (phase.name !== "running") return;
    const answers = { ...phase.answers, [phase.ids[phase.index]]: value };
    if (phase.index + 1 >= phase.ids.length) finish(phase.ids, answers, phase.startedAt, false);
    else setPhase({ ...phase, answers, index: phase.index + 1, revealed: false });
  }

  const live = (
    <p role="status" aria-live="assertive" className="sr-only">
      {announcement}
    </p>
  );

  if (phase.name === "intro") {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
        {live}
        <h1 className="text-3xl font-bold sm:text-4xl">{t.mock.title}</h1>
        <p className="mt-4 text-lg text-muted">{t.mock.intro}</p>
        <h2 className="mt-8 font-semibold">{t.mock.howTitle}</h2>
        <ol className="mt-3 space-y-2">
          {t.mock.how.map((line, i) => (
            <li key={i} className="flex gap-3">
              <span aria-hidden="true" className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-line text-sm font-semibold">
                {i + 1}
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={start}
          className="mt-8 inline-flex min-h-12 items-center rounded-full bg-accent px-7 font-semibold text-accent-ink transition-transform hover:-translate-y-0.5"
        >
          {t.mock.start}
        </button>
      </div>
    );
  }

  if (phase.name === "summary") {
    const { result } = phase;
    const known = result.answers.filter((a) => a.answer === "known").length;
    const weak = weakTopics(result);
    return (
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
        {live}
        {phase.timeUp ? <p className="mb-3 font-semibold text-unknown">{t.mock.timeUp}</p> : null}
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold sm:text-4xl">
          {t.mock.summaryTitle}
        </h1>
        <p className="mt-3 text-lg">{t.mock.summaryLine(known, result.answers.length, t.formatDuration(result.durationSeconds))}</p>

        <section className="mt-10" aria-labelledby="weak-title">
          <h2 id="weak-title" className="text-xl font-bold">
            {t.mock.weakTitle}
          </h2>
          {weak.length === 0 ? (
            <p className="mt-3 text-muted">{t.mock.weakNone}</p>
          ) : (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {weak.map((w) => {
                const topic = getTopic(w.topic);
                if (!topic) return null;
                return (
                  <li key={w.topic}>
                    <Link href={`${basePath()}/topics/${topic.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-4 hover:bg-surface-2">
                      <span className="flex items-center gap-3">
                        <LineBadge track={topic.track} />
                        <span className="font-semibold">
                          <InlineText text={topic.title.ar} />
                        </span>
                      </span>
                      <span className="text-sm text-unknown">{t.mock.weakItem(w.missed, w.asked)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="mt-10" aria-labelledby="answers-title">
          <h2 id="answers-title" className="text-xl font-bold">
            {t.mock.answersTitle}
          </h2>
          <ol className="mt-4 space-y-3">
            {result.answers.map((a, i) => {
              const q = getQuestion(a.questionId);
              if (!q) return null;
              const tone = a.answer === "known" ? "text-known" : a.answer === "unknown" ? "text-unknown" : "text-muted";
              return (
                <li key={a.questionId} className="flex gap-3">
                  <span className="w-5 shrink-0 font-semibold text-muted">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <Link href={`${basePath()}/questions/${q.id}`} className="underline-offset-4 hover:underline">
                      <InlineText text={q.prompt.ar} />
                    </Link>
                    <span className={`ms-2 text-sm font-semibold ${tone}`}>({t.mock.answer[a.answer]})</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" onClick={start} className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-accent-ink">
            {t.mock.again}
          </button>
          <Link href={`${basePath()}#map`} className="font-medium underline decoration-line decoration-2 underline-offset-[6px] hover:decoration-ink">
            {t.mock.toMap}
          </Link>
        </div>
      </div>
    );
  }

  const question = getQuestion(phase.ids[phase.index]);
  if (!question) return null;
  const lowTime = remaining <= 60;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-12">
      {live}
      <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-4 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="min-w-0">
          <p className="text-sm font-semibold">{t.mock.questionOf(phase.index + 1, phase.ids.length)}</p>
          <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
            {phase.ids.map((id, i) => (
              <span
                key={id}
                className={`h-1.5 w-8 rounded-full sm:w-10 ${i < phase.index ? "bg-ink" : i === phase.index ? "bg-js" : "bg-line"}`}
              />
            ))}
          </div>
        </div>
        <div className="text-end">
          <p className="text-xs text-muted">{t.mock.timeLeft}</p>
          <p role="timer" aria-live="off" dir="ltr" className={`font-mono text-2xl font-medium tabular-nums ${lowTime ? "text-unknown" : ""}`}>
            {clock(remaining)}
          </p>
        </div>
      </div>

      <div className="pt-8">
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold sm:text-3xl">
          <InlineText text={question.prompt.ar} />
        </h1>
        <CodeBlock source={question.code.source} language={question.code.language} label={t.codeLabel} className="mt-6" />

        {!phase.revealed ? (
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={() => setPhase({ ...phase, revealed: true })}
              className="inline-flex min-h-12 items-center rounded-full bg-accent px-7 font-semibold text-accent-ink"
            >
              {t.question.showAnswer}
            </button>
            <button type="button" onClick={() => answer("skipped")} className="font-medium text-muted underline underline-offset-4 hover:text-ink">
              {t.mock.skip}
            </button>
          </div>
        ) : (
          <div className="mt-8">
            <AnswerPanel question={question} headingLevel={2} />
            <div className="mt-10 border-t border-line pt-8">
              <h2 className="text-lg font-bold">{t.question.selfCheck}</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={() => answer("known")} className="inline-flex min-h-12 items-center rounded-full border-2 border-known px-6 font-semibold text-known hover:bg-known-soft">
                  {t.question.knew}
                </button>
                <button type="button" onClick={() => answer("unknown")} className="inline-flex min-h-12 items-center rounded-full border-2 border-unknown px-6 font-semibold text-unknown hover:bg-unknown-soft">
                  {t.question.didNotKnow}
                </button>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => finish(phase.ids, phase.answers, phase.startedAt, false)}
          className="mt-12 text-sm font-medium text-muted underline underline-offset-4 hover:text-ink"
        >
          {t.mock.finishNow}
        </button>
      </div>
    </div>
  );
}
