"use client";

import Link from "next/link";
import { getChallenge, getQuestion, itemHref, itemsForTopic, type TopicId } from "../content";
import { getDictionary } from "../i18n";
import { itemStatus } from "../progress/derive";
import { useProgress } from "../progress/store";
import { StatusBadge } from "./bits";
import { InlineText } from "./RichText";

/** The steps of one station, drawn as a short route: a vertical line with a stop per step. */
export function TopicSteps({ topicId, color }: { topicId: TopicId; color: "js" | "react" }) {
  const t = getDictionary();
  const progress = useProgress();
  const items = itemsForTopic(topicId);
  const statuses = items.map((i) => itemStatus(i, progress));
  const firstOpen = items.findIndex((_, i) => statuses[i] !== "done");
  const started = statuses.some((s) => s !== "new");
  const cta = firstOpen === -1 ? items[0] : items[firstOpen];
  const ctaLabel = firstOpen === -1 ? t.topic.again : started ? t.topic.continue : t.topic.start;
  const lineColor = color === "js" ? "bg-js" : "bg-react";
  const dotBorder = color === "js" ? "border-js" : "border-react";

  return (
    <div>
      <h2 className="text-lg font-semibold">{t.topic.steps}</h2>
      <div className="relative mt-4">
        <span aria-hidden="true" className={`absolute inset-y-5 start-[0.625rem] w-1 rounded-full ${lineColor}`} />
        <ol className="relative">
        {items.map((item, i) => {
          const status = statuses[i];
          const q = item.kind === "question" ? getQuestion(item.id) : undefined;
          const c = item.kind === "challenge" ? getChallenge(item.id) : undefined;
          const title = q ? q.prompt.ar : (c?.title.ar ?? "");
          return (
            <li key={item.id} className="relative flex gap-4 py-3">
              <span
                aria-hidden="true"
                className={`relative z-10 mt-1.5 size-6 shrink-0 rounded-full border-[5px] ${dotBorder} ${status === "done" ? (color === "js" ? "bg-js" : "bg-react") : "bg-surface"}`}
              />
              <Link href={itemHref(item)} className="group flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-1 rounded-lg">
                <span className="min-w-0">
                  <span className="block text-sm text-muted">{item.kind === "question" ? t.topic.question : t.topic.challenge}</span>
                  <span className="block font-medium group-hover:underline group-hover:underline-offset-4">
                    <InlineText text={title} />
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
        <Link
          href={itemHref(cta)}
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-accent-ink"
        >
          {ctaLabel}
        </Link>
      ) : null}
    </div>
  );
}
