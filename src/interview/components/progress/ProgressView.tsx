"use client";

import { useLocale, useTranslations } from "next-intl";
import { getQuestion, getTopic, itemHref, studyRoute, topics } from "../../content";
import { formatDate } from "../../i18n/format";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { hasAnyProgress, topicProgress, weakTopicsNow } from "../../logic/progress";
import { weakTopics } from "../../logic/mock";
import { useData, useIsClient } from "../../storage/store";
import { buttonPrimary, linkSecondary } from "../ui/styles";
import { LineBadge } from "../ui/LineBadge";
import { DataTransfer } from "./DataTransfer";
import { useDuration } from "../../i18n/use-duration";
import { InlineText } from "../ui/RichText";

/** "My progress": stations, past interviews, weak topics, and the learner's data. */
export function ProgressView() {
  const t = useTranslations("progress");
  const tm = useTranslations("mock");
  const locale = useLocale();
  const text = useLocalized();
  const duration = useDuration();
  const data = useData();
  const isClient = useIsClient();

  const rows = topics.map((topic) => ({ topic, ...topicProgress(topic.id, data) }));
  const finished = rows.filter((r) => r.total > 0 && r.done === r.total).length;
  const mocks = [...data.mocks].reverse();
  const weak = weakTopicsNow(data);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-3xl font-bold sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 text-lg text-muted">{t("intro")}</p>

      <section aria-labelledby="stations-title" className="mt-10">
        <h2 id="stations-title" className="text-xl font-bold">
          {t("stationsTitle")}
        </h2>
        {isClient ? <p className="mt-2 text-muted">{t("stationsSummary", { done: finished, total: rows.length })}</p> : null}
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {rows.map(({ topic, done, total }) => (
            <li key={topic.id}>
              <Link href={`/topics/${topic.id}`} className="flex items-center gap-3 py-3.5 hover:bg-surface-2">
                <LineBadge track={topic.track} className="shrink-0" />
                <span className="min-w-0 flex-1 font-medium">
                  <InlineText text={text(topic.title)} />
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <span aria-hidden="true" className="hidden h-2 w-24 overflow-hidden rounded-full bg-line sm:block">
                    <span
                      className={`block h-full rounded-full ${topic.track === "javascript" ? "bg-js" : "bg-react"}`}
                      style={{ width: `${total ? (isClient ? (done / total) * 100 : 0) : 0}%` }}
                    />
                  </span>
                  <span className="w-14 text-end text-sm tabular-nums text-muted">{t("stationProgress", { done: isClient ? done : 0, total })}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {isClient && !hasAnyProgress(data) ? (
          <p className="mt-4">
            {t("stationsEmpty")}{" "}
            <Link href={itemHref(studyRoute[0])} className={linkSecondary}>
              {t("stationsAction")}
            </Link>
          </p>
        ) : null}
      </section>

      <section aria-labelledby="weak-title" className="mt-12">
        <h2 id="weak-title" className="text-xl font-bold">
          {t("weakTitle")}
        </h2>
        {!isClient ? null : weak.length === 0 ? (
          <p className="mt-3 text-muted">{t("weakEmpty")}</p>
        ) : (
          <>
            <p className="mt-2 text-muted">{t("weakIntro")}</p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {weak.map((w) => {
                const topic = getTopic(w.topic);
                if (!topic) return null;
                return (
                  <li key={w.topic}>
                    <Link href={`/search?topic=${w.topic}&missed=1`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5 hover:bg-surface-2">
                      <span className="flex items-center gap-3">
                        <LineBadge track={topic.track} />
                        <span className="font-medium">
                          <InlineText text={text(topic.title)} />
                        </span>
                      </span>
                      <span className="text-sm text-unknown">{t("weakItem", { count: w.count })}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby="mocks-title" className="mt-12">
        <h2 id="mocks-title" className="text-xl font-bold">
          {t("mocksTitle")}
        </h2>
        {!isClient ? null : mocks.length === 0 ? (
          <div className="mt-3">
            <p className="text-muted">{t("mocksEmpty")}</p>
            <Link href="/mock" className={`${buttonPrimary} mt-4`}>
              {t("mocksAction")}
            </Link>
          </div>
        ) : (
          <ol className="mt-4 divide-y divide-line border-y border-line">
            {mocks.map((m) => {
              const known = m.answers.filter((a) => a.answer === "known").length;
              const weakInMock = weakTopics(m, (id) => getQuestion(id)?.topic);
              return (
                <li key={m.id} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="text-lg font-semibold tabular-nums">{t("mockScore", { known, total: m.answers.length })}</span>
                    <span className="text-sm text-muted">{t("mockMeta", { date: formatDate(locale, m.finishedAt), duration: duration(m.durationSeconds) })}</span>
                  </div>
                  {weakInMock.length > 0 ? (
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                      <span className="text-muted">{tm("weakTitle")}:</span>
                      {weakInMock.map((w, i) => {
                        const topic = getTopic(w.topic);
                        return topic ? (
                          <span key={w.topic}>
                            <Link href={`/topics/${topic.id}`} className="text-unknown underline-offset-4 hover:underline">
                              <InlineText text={text(topic.title)} />
                            </Link>
                            {i < weakInMock.length - 1 ? <span className="text-muted">{locale === "ar" ? "،" : ","}</span> : null}
                          </span>
                        ) : null;
                      })}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <DataTransfer />
    </div>
  );
}
