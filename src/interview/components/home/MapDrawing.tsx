"use client";

import { useLocale, useTranslations } from "next-intl";
import { getTopic, plain, type TopicId } from "../../content";
import { Link } from "../../i18n/navigation";
import { topicProgress, type TopicProgress } from "../../logic/progress";
import { RING } from "../../map/assemble";
import { BADGE_TEXT } from "../../map/measure";
import type { MapLayout, PlacedStation } from "../../map/types";
import { useData } from "../../storage/store";
import { trackColors } from "../ui/track-colors";

const RING_LENGTH = 2 * Math.PI * RING;

/**
 * Draws a computed layout (src/interview/map places every station and label). Station order in
 * the DOM is the study order, for keyboards and screen readers.
 */
export function MapDrawing({ layout, nextTopic, className }: { layout: MapLayout; nextTopic: TopicId | null; className: string }) {
  const t = useTranslations("map");
  return (
    <svg viewBox={layout.viewBox.join(" ")} className={className} role="group" aria-label={t("title")}>
      {layout.lines.map((line) => (
        <path key={line.track} d={line.d} fill="none" stroke={trackColors[line.track].svg} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {layout.badges.map((badge) => (
        <g key={badge.track} aria-hidden="true">
          <rect x={badge.x - badge.width / 2} y={badge.y - 14} width={badge.width} height={28} rx={14} fill={trackColors[badge.track].svg} />
          <text x={badge.x} y={badge.y + 5} textAnchor="middle" direction="ltr" fontSize={BADGE_TEXT} fontWeight={600} fill="var(--surface)" fontFamily="var(--font-code)">
            {badge.name}
          </text>
        </g>
      ))}
      {layout.stations.map((station) => (
        <Station key={station.id} station={station} layout={layout} isNext={station.id === nextTopic} />
      ))}
    </svg>
  );
}

function Station({ station, layout, isNext }: { station: PlacedStation; layout: MapLayout; isNext: boolean }) {
  const t = useTranslations("map");
  const locale = useLocale();
  const data = useData();
  const topic = getTopic(station.id);
  if (!topic) return null;

  const { x, y, label } = station;
  const progress = topicProgress(topic.id, data);
  const { done, total } = progress;
  const color = trackColors[station.track].svg;
  const name = t("stationLabel", { title: plain(topic.title, locale), done, total });

  return (
    <Link href={`/topics/${topic.id}`} className="station-link" aria-label={isNext ? `${name} (${t("next")})` : name}>
      {/* Bigger invisible hit area for touch. */}
      <circle cx={x} cy={y} r={34} fill="transparent" />
      <circle className="station-focus" cx={x} cy={y} r={34} fill="none" stroke="var(--focus)" strokeWidth={3} />
      {isNext && !progress.finished ? <circle className="station-pulse" cx={x} cy={y} r={RING} fill="none" stroke={color} strokeWidth={3} /> : null}
      <circle cx={x} cy={y} r={RING} fill="none" stroke="var(--line)" strokeWidth={3.5} />
      {done > 0 ? (
        <circle
          cx={x}
          cy={y}
          r={RING}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeDasharray={`${(done / total) * RING_LENGTH} ${RING_LENGTH}`}
          transform={`rotate(-90 ${x} ${y})`}
        />
      ) : null}
      <StationDot station={station} progress={progress} color={color} />
      <text textAnchor={label.anchor} direction={layout.direction} fontSize={layout.titleSize} fontWeight={600} fill="var(--ink)">
        {label.titleLines.map((line, i) => (
          <tspan key={i} x={label.x} y={label.titleY[i]}>
            {line}
          </tspan>
        ))}
      </text>
      <text x={label.x} y={label.subY} textAnchor={label.anchor} direction={layout.direction} fontSize={layout.subSize} fill="var(--muted)">
        {t("progress", { done, total })}
        {isNext ? (
          <tspan fill={color} fontWeight={600}>
            {"  ·  "}
            {t("next")}
          </tspan>
        ) : null}
      </text>
    </Link>
  );
}

/** Empty when not started, a dot inside when started, filled with a tick when finished. */
function StationDot({ station, progress, color }: { station: PlacedStation; progress: TopicProgress; color: string }) {
  const { x, y, interchange } = station;
  return (
    <g className="station-core">
      <circle
        cx={x}
        cy={y}
        r={interchange ? 17 : 15}
        fill={progress.finished ? color : "var(--surface)"}
        stroke={interchange ? "var(--ink)" : color}
        strokeWidth={interchange ? 5 : 6}
      />
      {progress.finished ? (
        <path d={`M ${x - 6} ${y + 0.5} l 4 4 l 8 -9`} fill="none" stroke="var(--surface)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      ) : progress.started ? (
        <circle cx={x} cy={y} r={5} fill={color} />
      ) : null}
    </g>
  );
}
