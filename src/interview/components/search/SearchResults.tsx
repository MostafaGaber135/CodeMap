"use client";

import { useTranslations } from "next-intl";
import { getTopic, itemHref, type StudyItem } from "../../content";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { itemStatus } from "../../logic/progress";
import { useData, useIsClient } from "../../storage/store";
import { LineBadge } from "../ui/LineBadge";
import { InlineText } from "../ui/RichText";
import { StatusBadge } from "../ui/StatusBadge";

export function SearchResults({ hits, onOpen }: { hits: StudyItem[]; onOpen: () => void }) {
  const t = useTranslations("common");
  const text = useLocalized();
  const data = useData();
  const isClient = useIsClient();
  return (
    <ul className="mt-4 divide-y divide-line border-y border-line">
      {hits.map((hit) => {
        const topic = getTopic(hit.topic);
        return (
          <li key={`${hit.kind}:${hit.id}`}>
            <Link href={itemHref(hit)} onClick={onOpen} className="group flex flex-col gap-1.5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
                  <LineBadge track={topic.track} />
                  <span>{t(hit.kind)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    <InlineText text={text(topic.title)} />
                  </span>
                  <span aria-hidden="true">·</span>
                  <span dir="ltr">{t(`level.${hit.level}`)}</span>
                </span>
                <span className="mt-1 block max-w-text font-medium group-hover:underline group-hover:underline-offset-4">
                  <InlineText text={text(hit.title)} />
                </span>
              </span>
              {isClient ? <StatusBadge status={itemStatus(hit, data)} /> : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
