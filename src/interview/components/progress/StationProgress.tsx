"use client";

import { useTranslations } from "next-intl";
import { itemHref, studyRoute, topics } from "../../content";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { hasAnyProgress, topicProgress } from "../../logic/progress";
import { useData, useIsClient } from "../../storage/store";
import { LineBadge } from "../ui/LineBadge";
import { InlineText } from "../ui/RichText";
import { linkSecondary } from "../ui/styles";
import { trackColors } from "../ui/track-colors";

export function StationProgress() {
  const t = useTranslations("progress");
  const text = useLocalized();
  const data = useData();
  const isClient = useIsClient();
  const rows = topics.map((topic) => ({ topic, ...topicProgress(topic.id, data) }));

  return (
    <section aria-labelledby="stations-title" className="mt-10">
      <h2 id="stations-title" className="text-xl font-bold">
        {t("stationsTitle")}
      </h2>
      {isClient ? (
        <p className="mt-2 text-muted">{t("stationsSummary", { done: rows.filter((r) => r.finished).length, total: rows.length })}</p>
      ) : null}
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
                  <span className={`block h-full rounded-full ${trackColors[topic.track].background}`} style={{ width: `${(done / total) * 100}%` }} />
                </span>
                <span className="w-14 text-end text-sm tabular-nums text-muted">{t("stationProgress", { done, total })}</span>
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
  );
}
