"use client";

import { useTranslations } from "next-intl";
import { itemHref, itemsForTopic, type TopicId, type TrackId } from "../../content";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { itemStatus } from "../../logic/progress";
import { useData } from "../../storage/store";
import { buttonPrimary } from "../ui/styles";
import { StatusBadge } from "../ui/StatusBadge";
import { InlineText } from "../ui/RichText";
import { trackColors } from "../ui/track-colors";

/** The steps of one station, drawn as a short route: a vertical line with a stop per step. */
export function TopicSteps({ topicId, track }: { topicId: TopicId; track: TrackId }) {
  const t = useTranslations("topic");
  const tc = useTranslations("common");
  const text = useLocalized();
  const data = useData();
  const items = itemsForTopic(topicId);
  const statuses = items.map((i) => itemStatus(i, data));
  const firstOpen = items.findIndex((_, i) => statuses[i] !== "done");
  const started = statuses.some((s) => s !== "new");
  const cta = firstOpen === -1 ? items[0] : items[firstOpen];
  const ctaLabel = firstOpen === -1 ? t("again") : started ? t("continue") : t("start");
  const color = trackColors[track];

  return (
    <div>
      <h2 className="text-lg font-semibold">{t("steps")}</h2>
      <div className="relative mt-4">
        <span aria-hidden="true" className={`absolute inset-y-5 start-[0.625rem] w-1 rounded-full ${color.background}`} />
        <ol className="relative">
          {items.map((item, i) => {
            const status = statuses[i];
            return (
              <li key={item.id} className="relative flex gap-4 py-3">
                <span
                  aria-hidden="true"
                  className={`relative z-10 mt-1.5 size-6 shrink-0 rounded-full border-[5px] ${color.border} ${status === "done" ? color.background : "bg-surface"}`}
                />
                <Link href={itemHref(item)} className="group flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-1 rounded-lg">
                  <span className="min-w-0">
                    <span className="block text-sm text-muted">{tc(item.kind)}</span>
                    <span className="block font-medium group-hover:underline group-hover:underline-offset-4">
                      <InlineText text={text(item.title)} />
                    </span>
                  </span>
                  <StatusBadge status={status} />
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
      {cta ? (
        <Link href={itemHref(cta)} className={`${buttonPrimary} mt-6`}>
          {ctaLabel}
        </Link>
      ) : null}
    </div>
  );
}
