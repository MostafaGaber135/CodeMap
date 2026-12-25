"use client";

import { useLocale, useTranslations } from "next-intl";
import { plain, topics, tracks } from "../../content";
import { localeDirection } from "../../i18n/routing";
import { nextItem, topicProgress } from "../../logic/progress";
import { narrowLayout } from "../../map/narrow";
import type { MapStationInput } from "../../map/types";
import { wideLayout } from "../../map/wide";
import { useData } from "../../storage/store";
import { MapDrawing } from "./MapDrawing";

/** The topic map, drawn like a transit map: a wide version for desktop, a tall one for phones. */
export function TopicMap() {
  const t = useTranslations("map");
  const locale = useLocale();
  const data = useData();
  const nextTopic = nextItem(data)?.topic ?? null;
  const direction = localeDirection[locale];

  const stations: MapStationInput[] = topics.map((topic) => {
    const { total } = topicProgress(topic.id, data);
    return {
      id: topic.id,
      track: topic.track,
      title: plain(topic.title, locale),
      // Room for the longest progress text a station can show.
      subSample: `${t("progress", { done: total, total })}  ·  ${t("next")}`,
    };
  });

  return (
    <div>
      <MapDrawing layout={wideLayout(tracks, stations, direction)} nextTopic={nextTopic} className="hidden w-full lg:block" />
      <MapDrawing layout={narrowLayout(tracks, stations, direction)} nextTopic={nextTopic} className="mx-auto block w-full max-w-[26rem] lg:hidden" />
      <MapLegend />
    </div>
  );
}

function MapLegend() {
  const t = useTranslations("map");
  return (
    <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted" aria-label={t("legendLabel")}>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
          <circle cx="10" cy="10" r="6.5" fill="var(--surface)" stroke="var(--muted)" strokeWidth="3" />
        </svg>
        {t("notStarted")}
      </li>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
          <circle cx="10" cy="10" r="6.5" fill="var(--surface)" stroke="var(--muted)" strokeWidth="3" />
          <circle cx="10" cy="10" r="2.6" fill="var(--muted)" />
        </svg>
        {t("inProgress")}
      </li>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
          <circle cx="10" cy="10" r="8" fill="var(--muted)" />
          <path d="M6.5 10.3l2.4 2.4 4.6-5" fill="none" stroke="var(--surface)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t("done")}
      </li>
    </ul>
  );
}
