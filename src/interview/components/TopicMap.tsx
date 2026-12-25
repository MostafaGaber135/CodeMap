"use client";

import Link from "next/link";
import { getTopic, topics, tracks, type TopicId, type TrackId } from "../content";
import { basePath, getDictionary } from "../i18n";
import { nextItem, topicProgress } from "../progress/derive";
import { useProgress } from "../progress/store";

// The topic map is drawn like a transit map. Coordinates are in SVG units; the SVG scales to
// its container. Two drawings: wide (lines run right to left, the reading direction) and
// narrow (lines run top to bottom). Station order in the DOM is the study order, for keyboards.

type LabelSide = "above" | "below" | "start" | "end";
interface StationPos {
  x: number;
  y: number;
  label: LabelSide;
}

interface Layout {
  viewBox: string;
  lines: { track: TrackId; d: string }[];
  badges: { track: TrackId; x: number; y: number }[];
  stations: Record<TopicId, StationPos>;
  /** Text sizes in SVG units, so they stay readable after scaling. */
  titleSize: number;
  subSize: number;
}

const WIDE: Layout = {
  viewBox: "0 0 1000 430",
  lines: [
    { track: "javascript", d: "M 893 150 H 200" },
    { track: "react", d: "M 640 150 V 290 Q 640 330 600 330 H 200" },
  ],
  badges: [
    { track: "javascript", x: 945, y: 150 },
    { track: "react", x: 690, y: 240 },
  ],
  stations: {
    "types-equality": { x: 860, y: 150, label: "above" },
    closures: { x: 640, y: 150, label: "above" },
    "this-binding": { x: 420, y: 150, label: "above" },
    "event-loop": { x: 200, y: 150, label: "above" },
    "react-state": { x: 420, y: 330, label: "below" },
    "react-effects": { x: 200, y: 330, label: "below" },
  },
  titleSize: 19,
  subSize: 15,
};

const NARROW: Layout = {
  viewBox: "0 0 360 700",
  lines: [
    { track: "javascript", d: "M 316 62 V 420" },
    { track: "react", d: "M 316 200 V 230 Q 316 255 291 255 H 69 Q 44 255 44 280 V 640" },
  ],
  badges: [
    { track: "javascript", x: 302, y: 36 },
    { track: "react", x: 44, y: 340 },
  ],
  stations: {
    "types-equality": { x: 316, y: 90, label: "start" },
    closures: { x: 316, y: 200, label: "start" },
    "this-binding": { x: 316, y: 310, label: "start" },
    "event-loop": { x: 316, y: 420, label: "start" },
    "react-state": { x: 44, y: 530, label: "end" },
    "react-effects": { x: 44, y: 640, label: "end" },
  },
  titleSize: 17,
  subSize: 14,
};

const TRACK_COLOR: Record<TrackId, string> = { javascript: "var(--js)", react: "var(--react)" };
/** Stations where lines meet are drawn as interchanges. */
const INTERCHANGE: TopicId[] = ["closures"];

function trackName(id: TrackId) {
  return tracks.find((t) => t.id === id)?.name ?? id;
}

function Badge({ track, x, y }: { track: TrackId; x: number; y: number }) {
  const name = trackName(track);
  const width = name.length * 8.6 + 22;
  return (
    <g aria-hidden="true">
      <rect x={x - width / 2} y={y - 14} width={width} height={28} rx={14} fill={TRACK_COLOR[track]} />
      <text x={x} y={y + 5} textAnchor="middle" direction="ltr" fontSize={14} fontWeight={600} fill="var(--surface)" fontFamily="var(--font-code)">
        {name}
      </text>
    </g>
  );
}

function MapDrawing({ layout, nextTopic, className }: { layout: Layout; nextTopic: TopicId | null; className: string }) {
  const t = getDictionary();
  const progress = useProgress();
  const base = basePath();

  return (
    <svg viewBox={layout.viewBox} className={className} role="group" aria-label={t.map.title}>
      {layout.lines.map((line) => (
        <path key={line.track} d={line.d} fill="none" stroke={TRACK_COLOR[line.track]} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {layout.badges.map((b) => (
        <Badge key={b.track} {...b} />
      ))}

      {topics.map((topic) => {
        const pos = layout.stations[topic.id];
        const p = topicProgress(topic.id, progress);
        const color = TRACK_COLOR[topic.track];
        const interchange = INTERCHANGE.includes(topic.id);
        const done = p.total > 0 && p.done === p.total;
        const isNext = nextTopic === topic.id;
        const title = topic.title.ar.replace(/`/g, "");
        const r = interchange ? 17 : 15;
        const arcR = 27;
        const circumference = 2 * Math.PI * arcR;

        // Label placement around the station.
        const gap = 44;
        const label =
          pos.label === "above"
            ? { x: pos.x, y: pos.y - gap - 22, anchor: "middle" as const, sub: 24 }
            : pos.label === "below"
              ? { x: pos.x, y: pos.y + gap + 8, anchor: "middle" as const, sub: 24 }
              : pos.label === "start"
                ? { x: pos.x - 40, y: pos.y - 2, anchor: "start" as const, sub: 22 }
                : { x: pos.x + 40, y: pos.y - 2, anchor: "end" as const, sub: 22 };

        return (
          <Link
            key={topic.id}
            href={`${base}/topics/${topic.id}`}
            className="station-link"
            aria-label={t.map.stationLabel(title, p.done, p.total) + (isNext ? ` (${t.map.next})` : "")}
          >
            {/* Bigger invisible hit area for touch. */}
            <circle cx={pos.x} cy={pos.y} r={34} fill="transparent" />
            <circle className="station-focus" cx={pos.x} cy={pos.y} r={34} fill="none" stroke="var(--focus)" strokeWidth={3} />
            {isNext && !done ? (
              <circle className="station-pulse" cx={pos.x} cy={pos.y} r={arcR} fill="none" stroke={color} strokeWidth={3} />
            ) : null}
            {/* Progress ring */}
            <circle cx={pos.x} cy={pos.y} r={arcR} fill="none" stroke="var(--line)" strokeWidth={3.5} />
            {p.done > 0 ? (
              <circle
                cx={pos.x}
                cy={pos.y}
                r={arcR}
                fill="none"
                stroke="var(--ink)"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeDasharray={`${(p.done / p.total) * circumference} ${circumference}`}
                transform={`rotate(-90 ${pos.x} ${pos.y})`}
              />
            ) : null}
            <g className="station-core">
              <circle
                cx={pos.x}
                cy={pos.y}
                r={r}
                fill={done ? color : "var(--surface)"}
                stroke={interchange ? "var(--ink)" : color}
                strokeWidth={interchange ? 5 : 6}
              />
              {done ? (
                <path
                  d={`M ${pos.x - 6} ${pos.y + 0.5} l 4 4 l 8 -9`}
                  fill="none"
                  stroke="var(--surface)"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : p.started ? (
                <circle cx={pos.x} cy={pos.y} r={5} fill={color} />
              ) : null}
            </g>
            <text
              x={label.x}
              y={label.y}
              textAnchor={label.anchor}
              direction="rtl"
              fontSize={layout.titleSize}
              fontWeight={600}
              fill="var(--ink)"
            >
              {title}
            </text>
            <text
              x={label.x}
              y={label.y + label.sub}
              textAnchor={label.anchor}
              direction="rtl"
              fontSize={layout.subSize}
              fill="var(--muted)"
            >
              {t.map.progress(p.done, p.total)}
              {isNext ? (
                <tspan fill={color} fontWeight={600}>
                  {"  ·  "}
                  {t.map.next}
                </tspan>
              ) : null}
            </text>
          </Link>
        );
      })}
    </svg>
  );
}

export function TopicMap() {
  const t = getDictionary();
  const progress = useProgress();
  const next = nextItem(progress);
  const nextTopic = next ? (getTopic(next.topic)?.id ?? null) : null;

  return (
    <div>
      <MapDrawing layout={WIDE} nextTopic={nextTopic} className="hidden w-full lg:block" />
      <MapDrawing layout={NARROW} nextTopic={nextTopic} className="mx-auto block w-full max-w-[26rem] lg:hidden" />
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted" aria-label={t.map.legendLabel}>
        <li className="flex items-center gap-2">
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
            <circle cx="10" cy="10" r="6.5" fill="var(--surface)" stroke="var(--muted)" strokeWidth="3" />
          </svg>
          {t.map.legend.notStarted}
        </li>
        <li className="flex items-center gap-2">
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
            <circle cx="10" cy="10" r="6.5" fill="var(--surface)" stroke="var(--muted)" strokeWidth="3" />
            <circle cx="10" cy="10" r="2.6" fill="var(--muted)" />
          </svg>
          {t.map.legend.inProgress}
        </li>
        <li className="flex items-center gap-2">
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
            <circle cx="10" cy="10" r="8" fill="var(--muted)" />
            <path d="M6.5 10.3l2.4 2.4 4.6-5" fill="none" stroke="var(--surface)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t.map.legend.done}
        </li>
      </ul>
    </div>
  );
}
