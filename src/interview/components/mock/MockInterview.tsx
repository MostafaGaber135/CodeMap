"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getQuestion, getTopic, plain, questions, topics, type Level } from "../../content";
import { clock } from "../../i18n/format";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { answerMock, finishMock, revealMockAnswer, startMock } from "../../storage/actions";
import { isExpired, MOCK_COUNTS, pickQuestions, questionsFor, remainingSeconds, SECONDS_PER_QUESTION, weakTopics } from "../../logic/mock";
import type { MockRecord, MockSession } from "../../storage/schema";
import { dataStore, useData, useIsClient } from "../../storage/store";
import { AnswerPanel } from "../question/AnswerPanel";
import { buttonPrimary, linkSecondary } from "../ui/styles";
import { LineBadge } from "../ui/LineBadge";
import { CodeBlock } from "../ui/CodeBlock";
import { useDuration } from "../../i18n/use-duration";
import { InlineText } from "../ui/RichText";

/** The mock interview page: set up, run (saved, so leaving and coming back keeps it), summary. */
export function MockInterview() {
  const t = useTranslations("mock");
  const isClient = useIsClient();
  const data = useData();
  const [finished, setFinished] = useState<{ result: MockRecord; timeUp: "now" | "away" | null } | null>(null);
  const [checkedAway, setCheckedAway] = useState(false);
  const session = data.mockSession;

  // Came back after the time ran out: finish it now and show the result.
  useEffect(() => {
    if (!isClient || checkedAway) return;
    const s = dataStore.getSnapshot().mockSession;
    const result = s && isExpired(s, new Date()) ? finishMock() : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time check of saved state after hydration
    setCheckedAway(true);
    if (result) setFinished({ result, timeUp: "away" });
  }, [isClient, checkedAway]);

  if (!isClient || !checkedAway) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
        <h1 className="text-3xl font-bold sm:text-4xl">{t("title")}</h1>
      </div>
    );
  }
  if (session) return <Running session={session} onFinish={(result, timeUp) => setFinished({ result, timeUp: timeUp ? "now" : null })} />;
  if (finished) return <Summary result={finished.result} timeUp={finished.timeUp} onAgain={() => setFinished(null)} />;
  return <Setup />;
}

// ---- Setup -----------------------------------------------------------------------------------

function Setup() {
  const t = useTranslations("mock");
  const locale = useLocale();
  const [topic, setTopic] = useState<string | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [count, setCount] = useState<number>(MOCK_COUNTS[0]);
  const topicId = useId();
  const levelId = useId();
  const countName = useId();
  const pool = questionsFor({ topic, level }, questions);
  const available = pool.length;
  const willAsk = Math.min(count, available);

  function start(n: number) {
    const picked = pickQuestions(dataStore.getSnapshot(), pool, n);
    if (picked.length > 0) startMock({ topic, level, count: picked.length }, picked);
  }

  const select = "mt-2 block min-h-12 w-full rounded-xl border border-line bg-bg px-3 text-base focus:border-ink";

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-3xl font-bold sm:text-4xl">{t("title")}</h1>
      <p className="mt-4 text-lg text-muted">{t("intro")}</p>

      <section aria-labelledby="setup-title" className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 id="setup-title" className="text-lg font-bold">
          {t("setupTitle")}
        </h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={topicId} className="font-medium">
              {t("topic")}
            </label>
            <select id={topicId} value={topic ?? ""} onChange={(e) => setTopic(e.target.value || null)} className={select}>
              <option value="">{t("allTopics")}</option>
              {topics.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {plain(tp.title, locale)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={levelId} className="font-medium">
              {t("level")}
            </label>
            <select id={levelId} value={level ?? ""} onChange={(e) => setLevel((e.target.value || null) as Level | null)} className={select}>
              <option value="">{t("allLevels")}</option>
              <option value="junior">Junior</option>
              <option value="mid">Mid</option>
            </select>
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="font-medium">{t("count")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {MOCK_COUNTS.map((n) => (
              <label
                key={n}
                className="relative inline-flex min-h-12 cursor-pointer items-center rounded-full border border-line px-5 font-semibold has-checked:border-ink has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
              >
                <input type="radio" name={countName} value={n} checked={count === n} onChange={() => setCount(n)} className="sr-only" />
                {t("countOption", { count: n })}
              </label>
            ))}
          </div>
        </fieldset>

        <p className="mt-5 text-muted" aria-live="polite">
          {t("available", { count: available })}
          {available > 0 && available < count ? <> {t("tooFew", { available })}</> : null}
        </p>
        {available > 0 ? <p className="mt-1 text-sm text-muted">{t("duration", { minutes: (willAsk * SECONDS_PER_QUESTION) / 60 })}</p> : null}

        <div className="mt-5">
          {available === 0 ? (
            <p className="rounded-xl bg-surface-2 px-4 py-3">{t("noneAvailable")}</p>
          ) : available < count ? (
            <button type="button" onClick={() => start(available)} className={`${buttonPrimary} px-7`}>
              {t("startWithAvailable", { count: available })}
            </button>
          ) : (
            <button type="button" onClick={() => start(count)} className={`${buttonPrimary} px-7`}>
              {t("start")}
            </button>
          )}
        </div>
      </section>

      <h2 className="mt-10 font-semibold">{t("howTitle")}</h2>
      <ol className="mt-3 space-y-2">
        {[t("how1"), t("how2"), t("how3")].map((line, i) => (
          <li key={i} className="flex gap-3">
            <span aria-hidden="true" className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-line text-sm font-semibold">
              {i + 1}
            </span>
            <span>{line}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ---- Running ---------------------------------------------------------------------------------

function Running({ session, onFinish }: { session: MockSession; onFinish: (result: MockRecord, timeUp: boolean) => void }) {
  const t = useTranslations("mock");
  const tq = useTranslations("question");
  const tc = useTranslations("common");
  const text = useLocalized();
  const [now, setNow] = useState(() => Date.now());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  // Tick, and end the interview when the time is up.
  useEffect(() => {
    const id = setInterval(() => {
      const ts = new Date();
      setNow(ts.getTime());
      const s = dataStore.getSnapshot().mockSession;
      if (s && isExpired(s, ts)) {
        const result = finishMock(undefined, ts);
        if (result) onFinishRef.current(result, true);
      }
    }, 250);
    return () => clearInterval(id);
  }, []);

  // Focus each new question's heading.
  useEffect(() => {
    headingRef.current?.focus();
  }, [session.index]);

  const remaining = remainingSeconds(session, new Date(now));
  const lowTime = remaining <= 60;
  const question = getQuestion(session.questionIds[session.index]);
  if (!question) return null;

  function respond(value: "known" | "unknown" | "skipped") {
    const result = answerMock(value);
    if (result) onFinishRef.current(result, false);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-12">
      <p role="status" aria-live="assertive" className="sr-only">
        {lowTime ? t("oneMinuteLeft") : ""}
      </p>
      <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-4 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="min-w-0">
          <p className="text-sm font-semibold">{t("questionOf", { index: session.index + 1, total: session.questionIds.length })}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5" aria-hidden="true">
            {session.questionIds.map((id, i) => (
              <span key={id} className={`h-1.5 w-6 rounded-full sm:w-8 ${i < session.index ? "bg-ink" : i === session.index ? "bg-js" : "bg-line"}`} />
            ))}
          </div>
        </div>
        <div className="shrink-0 text-end">
          <p className="text-xs text-muted">{t("timeLeft")}</p>
          <p role="timer" aria-live="off" dir="ltr" className={`font-mono text-2xl font-medium tabular-nums ${lowTime ? "text-unknown" : ""}`}>
            {clock(remaining)}
          </p>
        </div>
      </div>

      <div className="pt-8">
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold sm:text-3xl">
          <InlineText text={text(question.prompt)} />
        </h1>
        <CodeBlock source={question.code.source} language={question.code.language} label={tc("codeLabel")} className="mt-6" />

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

        <button
          type="button"
          onClick={() => {
            const result = finishMock();
            if (result) onFinishRef.current(result, false);
          }}
          className="mt-12 text-sm font-medium text-muted underline underline-offset-4 hover:text-ink"
        >
          {t("finishNow")}
        </button>
      </div>
    </div>
  );
}

// ---- Summary ---------------------------------------------------------------------------------

function Summary({ result, timeUp, onAgain }: { result: MockRecord; timeUp: "now" | "away" | null; onAgain: () => void }) {
  const t = useTranslations("mock");
  const text = useLocalized();
  const duration = useDuration();
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  const known = result.answers.filter((a) => a.answer === "known").length;
  const weak = weakTopics(result, (id) => getQuestion(id)?.topic);
  const missedAny = result.answers.some((a) => a.answer === "unknown");

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      {timeUp ? (
        <p role="status" className="mb-3 font-semibold text-unknown">
          {timeUp === "away" ? t("timeUpAway") : t("timeUp")}
        </p>
      ) : null}
      <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold sm:text-4xl">
        {t("summaryTitle")}
      </h1>
      <p className="mt-3 text-lg">{t("summaryLine", { known, total: result.answers.length, duration: duration(result.durationSeconds) })}</p>

      <section className="mt-10" aria-labelledby="weak-title">
        <h2 id="weak-title" className="text-xl font-bold">
          {t("weakTitle")}
        </h2>
        {weak.length === 0 ? (
          <p className="mt-3 text-muted">{t("weakNone")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {weak.map((w) => {
              const topic = getTopic(w.topic);
              if (!topic) return null;
              return (
                <li key={w.topic}>
                  <Link href={`/topics/${topic.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-4 hover:bg-surface-2">
                    <span className="flex items-center gap-3">
                      <LineBadge track={topic.track} />
                      <span className="font-semibold">
                        <InlineText text={text(topic.title)} />
                      </span>
                    </span>
                    <span className="text-sm text-unknown">{t("weakItem", { missed: w.missed, asked: w.asked })}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-10" aria-labelledby="answers-title">
        <h2 id="answers-title" className="text-xl font-bold">
          {t("answersTitle")}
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
                  <Link href={`/questions/${q.id}`} className="underline decoration-line underline-offset-4 hover:decoration-ink">
                    <InlineText text={text(q.prompt)} />
                  </Link>
                  <span className={`ms-2 text-sm font-semibold ${tone}`}>({t(`answer.${a.answer}`)})</span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={onAgain} className={buttonPrimary}>
          {t("again")}
        </button>
        {missedAny ? (
          <Link href="/review" className={linkSecondary}>
            {t("toReview")}
          </Link>
        ) : null}
        <Link href="/" className={linkSecondary}>
          {t("toMap")}
        </Link>
      </div>
    </div>
  );
}
