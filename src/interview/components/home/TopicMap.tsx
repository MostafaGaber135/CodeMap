"use client";

import { useLocale, useTranslations } from "next-intl";
import { plain, topics, tracks, type TopicId, type TrackId } from "../../content";
import { Link } from "../../i18n/navigation";
import { localeDirection } from "../../i18n/routing";
import { narrowLayout, wideLayout, type MapLayout, type MapStationInput } from "../../map/layout";
import { nextItem, topicProgress } from "../../logic/progress";
import { useData } from "../../storage/store";

// The topic map, drawn like a transit map. map/layout.ts places every station and label from the
// station list (tested for overlaps with 12 stations); this file only draws. Station order in the
// DOM is the study order, for keyboards and screen readers.

const TRACK_COLOR: Record<string, string> = { javascript: "var(--js)", react: "var(--react)" };
const RING = 27;

function MapDrawing({ layout, nextTopic, className }: { layout: MapLayout; nextTopic: TopicId | null; className: string }) {
  const t = useTranslations("map");
  const locale = useLocale();
  const data = useData();
  const [x, y, w, h] = layout.viewBox;

  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} className={className} role="group" aria-label={t("title")}>
      {layout.lines.map((line) => (
        <path key={line.track} d={line.d} fill="none" stroke={TRACK_COLOR[line.track]} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {layout.badges.map((b) => (
        <g key={b.track} aria-hidden="true">
          <rect x={b.x - b.width / 2} y={b.y - 14} width={b.width} height={28} rx={14} fill={TRACK_COLOR[b.track]} />
          <text x={b.x} y={b.y + 5} textAnchor="middle" direction="ltr" fontSize={14} fontWeight={600} fill="var(--surface)" fontFamily="var(--font-code)">
            {b.name}
          </text>
        </g>
      ))}

      {layout.stations.map((s) => {
        const topic = topics.find((tp) => tp.id === s.id);
        if (!topic) return null;
        const p = topicProgress(topic.id, data);
        const color = TRACK_COLOR[s.track];
        const done = p.total > 0 && p.done === p.total;
        const isNext = nextTopic === topic.id;
        const title = plain(topic.title, locale);
        const r = s.interchange ? 17 : 15;
        const circumference = 2 * Math.PI * RING;
        const { label } = s;

        return (
          <Link
            key={s.id}
            href={`/topics/${topic.id}`}
            className="station-link"
            aria-label={t("stationLabel", { title, done: p.done, total: p.total }) + (isNext ? ` (${t("next")})` : "")}
          >
            {/* Bigger invisible hit area for touch. */}
            <circle cx={s.x} cy={s.y} r={34} fill="transparent" />
            <circle className="station-focus" cx={s.x} cy={s.y} r={34} fill="none" stroke="var(--focus)" strokeWidth={3} />
            {isNext && !done ? <circle className="station-pulse" cx={s.x} cy={s.y} r={RING} fill="none" stroke={color} strokeWidth={3} /> : null}
            {/* Progress ring */}
            <circle cx={s.x} cy={s.y} r={RING} fill="none" stroke="var(--line)" strokeWidth={3.5} />
            {p.done > 0 ? (
              <circle
                cx={s.x}
                cy={s.y}
                r={RING}
                fill="none"
                stroke="var(--ink)"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeDasharray={`${(p.done / p.total) * circumference} ${circumference}`}
                transform={`rotate(-90 ${s.x} ${s.y})`}
              />
            ) : null}
            <g className="station-core">
              <circle cx={s.x} cy={s.y} r={r} fill={done ? color : "var(--surface)"} stroke={s.interchange ? "var(--ink)" : color} strokeWidth={s.interchange ? 5 : 6} />
              {done ? (
                <path
                  d={`M ${s.x - 6} ${s.y + 0.5} l 4 4 l 8 -9`}
                  fill="none"
                  stroke="var(--surface)"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : p.started ? (
                <circle cx={s.x} cy={s.y} r={5} fill={color} />
              ) : null}
            </g>
            <text textAnchor={label.anchor} direction={layout.direction} fontSize={layout.titleSize} fontWeight={600} fill="var(--ink)">
              {label.titleLines.map((line, i) => (
                <tspan key={i} x={label.x} y={label.titleY[i]}>
                  {line}
                </tspan>
              ))}
            </text>
            <text x={label.x} y={label.subY} textAnchor={label.anchor} direction={layout.direction} fontSize={layout.subSize} fill="var(--muted)">
              {t("progress", { done: p.done, total: p.total })}
              {isNext ? (
                <tspan fill={color} fontWeight={600}>
                  {"  ·  "}
                  {t("next")}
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
  const t = useTranslations("map");
  const locale = useLocale();
  const data = useData();
  const next = nextItem(data);
  const dir = localeDirection[locale];

  // Room for the longest progress text a station can show.
  const stations: MapStationInput[] = topics.map((topic) => {
    const total = topicProgress(topic.id, data).total;
    return {
      id: topic.id,
      track: topic.track,
      title: plain(topic.title, locale),
      subSample: `${t("progress", { done: total, total })}  ·  ${t("next")}`,
    };
  });
  const mapTracks = tracks.map((tr) => ({ id: tr.id as TrackId, name: tr.name, branchesFrom: tr.branchesFrom }));
  const wide = wideLayout(mapTracks, stations, dir);
  const narrow = narrowLayout(mapTracks, stations, dir);

  return (
    <div>
      <MapDrawing layout={wide} nextTopic={next?.topic ?? null} className="hidden w-full lg:block" />
      <MapDrawing layout={narrow} nextTopic={next?.topic ?? null} className="mx-auto block w-full max-w-[26rem] lg:hidden" />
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
    </div>
  );
}
