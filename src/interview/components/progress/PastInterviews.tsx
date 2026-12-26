"use client";

import { useLocale, useTranslations } from "next-intl";
import { formatDate } from "../../i18n/format";
import { Link } from "../../i18n/navigation";
import { useDuration } from "../../i18n/use-duration";
import { useLocalized } from "../../i18n/use-localized";
import { answerCount, weakTopics } from "../../logic/mock";
import type { MockRecord } from "../../storage/schema";
import { useData, useIsClient } from "../../storage/store";
import { InlineText } from "../ui/RichText";
import { buttonPrimary, linkText } from "../ui/styles";

/** Every saved mock interview, newest first. */
export function PastInterviews() {
  const t = useTranslations("progress");
  const isClient = useIsClient();
  const mocks = [...useData().mocks].reverse();
  return (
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
          {mocks.map((mock) => (
            <InterviewRow key={mock.id} mock={mock} />
          ))}
        </ol>
      )}
    </section>
  );
}

function InterviewRow({ mock }: { mock: MockRecord }) {
  const t = useTranslations("progress");
  const locale = useLocale();
  const duration = useDuration();
  return (
    <li className="pb-2 pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-lg font-semibold tabular-nums">{t("mockScore", { known: answerCount(mock, "known"), total: mock.answers.length })}</span>
        <span className="text-sm text-muted">{t("mockMeta", { date: formatDate(locale, mock.finishedAt), duration: duration(mock.durationSeconds) })}</span>
      </div>
      <WeakTopicLinks mock={mock} />
    </li>
  );
}

function WeakTopicLinks({ mock }: { mock: MockRecord }) {
  const t = useTranslations("mock");
  const locale = useLocale();
  const text = useLocalized();
  const weak = weakTopics(mock);
  if (weak.length === 0) return null;
  const comma = locale === "ar" ? "،" : ",";
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-sm">
      <span className="text-muted">{t("weakTitle")}:</span>
      {weak.map(({ topic }, i) => (
        <span key={topic.id}>
          <Link href={`/topics/${topic.id}`} className={`${linkText} text-unknown`}>
            <span>
              <InlineText text={text(topic.title)} />
            </span>
          </Link>
          {i < weak.length - 1 ? <span className="text-muted">{comma}</span> : null}
        </span>
      ))}
    </p>
  );
}
