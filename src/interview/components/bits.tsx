import Link from "next/link";
import { getTopic, tracks, type TopicId, type TrackId } from "../content";
import { basePath, getDictionary } from "../i18n";
import type { ItemStatus } from "../progress/derive";
import { InlineText } from "./RichText";

export function LineBadge({ track, className = "" }: { track: TrackId; className?: string }) {
  const name = tracks.find((t) => t.id === track)?.name ?? track;
  const color = track === "javascript" ? "bg-js" : "bg-react";
  return (
    <span dir="ltr" className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs font-medium text-surface ${color} ${className}`}>
      {name}
    </span>
  );
}

const STATUS_STYLE: Record<ItemStatus, string> = {
  new: "border-line text-muted",
  review: "border-transparent bg-unknown-soft text-unknown",
  done: "border-transparent bg-known-soft text-known",
};

export function StatusBadge({ status }: { status: ItemStatus }) {
  const t = getDictionary();
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-sm font-medium ${STATUS_STYLE[status]}`}>
      {t.topic.status[status]}
    </span>
  );
}

/** "JavaScript › Closures" above a question or challenge. */
export function StationTrail({ topicId }: { topicId: TopicId }) {
  const topic = getTopic(topicId);
  if (!topic) return null;
  return (
    <nav aria-label={getDictionary().trailLabel} className="flex flex-wrap items-center gap-2 text-sm">
      <LineBadge track={topic.track} />
      <Link href={`${basePath()}/topics/${topic.id}`} className="font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
        <InlineText text={topic.title.ar} />
      </Link>
    </nav>
  );
}
