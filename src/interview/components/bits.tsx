import { useTranslations } from "next-intl";
import { getTopic, trackName, type TopicId, type TrackId } from "../content";
import { Link } from "../i18n/navigation";
import { useLocalized } from "../i18n/use-localized";
import type { ItemStatus } from "../progress/derive";
import { InlineText } from "./RichText";

export function LineBadge({ track, className = "" }: { track: TrackId; className?: string }) {
  const color = track === "javascript" ? "bg-js" : "bg-react";
  return (
    <span dir="ltr" className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs font-medium text-surface ${color} ${className}`}>
      {trackName(track)}
    </span>
  );
}

const STATUS_STYLE: Record<ItemStatus, string> = {
  new: "border-line text-muted",
  review: "border-transparent bg-unknown-soft text-unknown",
  done: "border-transparent bg-known-soft text-known",
};

export function StatusBadge({ status }: { status: ItemStatus }) {
  const t = useTranslations("topic.status");
  return (
    <span className={`inline-flex shrink-0 items-center self-start rounded-full border px-2.5 py-0.5 text-sm font-medium ${STATUS_STYLE[status]}`}>
      {t(status)}
    </span>
  );
}

/** "JavaScript › Closures" above a question or challenge. */
export function StationTrail({ topicId }: { topicId: TopicId }) {
  const t = useTranslations("common");
  const text = useLocalized();
  const topic = getTopic(topicId);
  if (!topic) return null;
  return (
    <nav aria-label={t("trailLabel")} className="flex flex-wrap items-center gap-2 text-sm">
      <LineBadge track={topic.track} />
      <Link href={`/topics/${topic.id}`} className="font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
        <InlineText text={text(topic.title)} />
      </Link>
    </nav>
  );
}

/** Primary and secondary action styles, shared so every page looks the same. */
export const buttonPrimary =
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-accent px-6 font-semibold text-accent-ink transition-transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60";
export const linkSecondary =
  "font-medium underline decoration-line decoration-2 underline-offset-[6px] hover:decoration-ink";
