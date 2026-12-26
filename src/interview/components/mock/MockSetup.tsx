"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { questions, type Level, type TopicId } from "../../content";
import { matchesFilter } from "../../logic/filter";
import { MOCK_COUNTS, pickQuestions, SECONDS_PER_QUESTION } from "../../logic/mock";
import { startMock } from "../../storage/actions";
import { dataStore } from "../../storage/store";
import { LevelSelect, TopicSelect } from "../ui/ContentFilterFields";
import { PageColumn, PageTitle } from "../ui/Page";
import { buttonPrimary } from "../ui/styles";

const selectClass = "mt-2 block min-h-12 w-full text-ellipsis rounded-xl border border-line bg-bg px-3 text-base focus:border-ink";

/** Choose a topic, a level and how many questions, then start. */
export function MockSetup() {
  const t = useTranslations("mock");
  const [topic, setTopic] = useState<TopicId | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [count, setCount] = useState<number>(MOCK_COUNTS[0]);
  const topicId = useId();
  const levelId = useId();
  const pool = questions.filter((q) => matchesFilter(q, { topic, level }));
  const available = pool.length;
  const willAsk = Math.min(count, available);

  function start() {
    const picked = pickQuestions(dataStore.getSnapshot(), pool, willAsk);
    startMock({ topic, level, count: picked.length }, picked);
  }

  return (
    <PageColumn>
      <PageTitle>{t("title")}</PageTitle>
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
            <TopicSelect id={topicId} value={topic} onChange={setTopic} allLabel={t("allTopics")} className={selectClass} />
          </div>
          <div>
            <label htmlFor={levelId} className="font-medium">
              {t("level")}
            </label>
            <LevelSelect id={levelId} value={level} onChange={setLevel} allLabel={t("allLevels")} className={selectClass} />
          </div>
        </div>

        <CountChoice value={count} onChange={setCount} />

        <p className="mt-5 text-muted" aria-live="polite">
          {t("available", { count: available })}
          {available > 0 && available < count ? <> {t("tooFew", { available })}</> : null}
        </p>
        {available > 0 ? <p className="mt-1 text-sm text-muted">{t("duration", { minutes: (willAsk * SECONDS_PER_QUESTION) / 60 })}</p> : null}

        <div className="mt-5">
          {available === 0 ? (
            <p className="rounded-xl bg-surface-2 px-4 py-3">{t("noneAvailable")}</p>
          ) : (
            <button type="button" onClick={start} className={`${buttonPrimary} px-7`}>
              {available < count ? t("startWithAvailable", { count: available }) : t("start")}
            </button>
          )}
        </div>
      </section>

      <HowItWorks />
    </PageColumn>
  );
}

function CountChoice({ value, onChange }: { value: number; onChange: (count: number) => void }) {
  const t = useTranslations("mock");
  const name = useId();
  return (
    <fieldset className="mt-5">
      <legend className="font-medium">{t("count")}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {MOCK_COUNTS.map((n) => (
          <label
            key={n}
            className="relative inline-flex min-h-12 cursor-pointer items-center rounded-full border border-line px-5 font-semibold has-checked:border-ink has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
          >
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" />
            {t("countOption", { count: n })}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function HowItWorks() {
  const t = useTranslations("mock");
  return (
    <>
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
    </>
  );
}
