"use client";

import { useTranslations } from "next-intl";
import { Link } from "../../i18n/navigation";
import { topicsToImprove } from "../../logic/progress";
import { useData, useIsClient } from "../../storage/store";
import { TopicName } from "../ui/TopicName";

export function TopicsToImprove() {
  const t = useTranslations("progress");
  const isClient = useIsClient();
  const weak = topicsToImprove(useData());
  return (
    <section aria-labelledby="weak-title" className="mt-12">
      <h2 id="weak-title" className="text-xl font-bold">
        {t("weakTitle")}
      </h2>
      {!isClient ? null : weak.length === 0 ? <p className="mt-3 text-muted">{t("weakEmpty")}</p> : <TopicList weak={weak} />}
    </section>
  );
}

function TopicList({ weak }: { weak: ReturnType<typeof topicsToImprove> }) {
  const t = useTranslations("progress");
  return (
    <>
      <p className="mt-2 text-muted">{t("weakIntro")}</p>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {weak.map(({ topic, count }) => (
          <li key={topic.id}>
            <Link href={`/search?topic=${topic.id}&missed=1`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5 hover:bg-surface-2">
              <TopicName topic={topic} className="font-medium" />
              <span className="text-sm text-unknown">{t("weakItem", { count })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
