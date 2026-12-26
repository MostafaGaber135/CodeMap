import { assembleLayout, BADGE_HEIGHT, RING, splitTracks, trackLine, type Branch } from "./assemble";
import { badgeWidth, boxesOverlap, labelWidth, titleLineHeight, widestTitle, wrapTitle } from "./measure";
import type { Box, Direction, MapBadge, MapLayout, MapLine, MapStationInput, MapTrackInput, PlacedStation, StationLabel } from "./types";

// The horizontal map: the main line runs along the reading direction, and a branch line drops
// below it from its interchange station and runs the same way. Labels sit above or below the
// line, on whichever side is free.

type Side = "above" | "below";
type Span = [left: number, right: number];

const EDGE = 10;
const SIZES = { title: 19, sub: 15 };
const LABEL_GAP = 40;
const MAX_SPACING = 230;
/** Free space between two labels on the same side, and between a label and the branch line. */
const LABEL_SPACE = 12;
const DROP_SPACE = 14;
const MAIN_Y = 0;

/**
 * `width` is the room to spread the stations over, in units of which the text sizes above are a
 * fixed part: a wider map in units has smaller text on the same screen.
 */
export function wideLayout(tracks: MapTrackInput[], stations: MapStationInput[], direction: Direction, width: number): MapLayout {
  const { main, mainStations, branches, interchangeIds } = splitTracks(tracks, stations);
  const badge = badgeWidth(main.name);

  // Right-to-left coordinates: the line starts at the right edge, clear of its badge, and runs left.
  const startX = width - EDGE - badge - 28 - RING;
  const longest = Math.max(widestTitle(stations.map((s) => s.title), SIZES), 120);
  const gaps = mainStations.length - 1;
  // The last label needs half its width beside it: half the longest title, or half of the widest
  // label that fits between its neighbours (see labelMax).
  const endX = Math.min(width / 2, Math.min(longest, 240) / 2 + EDGE, startX / (gaps + 1) + EDGE);
  const spacing = gaps > 0 ? Math.min(MAX_SPACING, (startX - endX) / gaps) : 0;

  const placed = placeMainStations(mainStations, startX, spacing, interchangeIds);
  const lowestLabel = placed.filter((s) => s.label.titleY[0] > MAIN_Y).map((s) => s.label.box[3]);
  const badgeX = width - EDGE - badge / 2;
  const parts = {
    stations: placed,
    lines: [trackLine(main, [[badgeX, MAIN_Y], [placed.at(-1)?.x ?? startX, MAIN_Y]])],
    badges: [{ track: main.id, name: main.name, x: badgeX, y: MAIN_Y, width: badge }],
    width,
    sizes: SIZES,
  };

  // The branch's badge sits on its drop, under the lowest main-line label, so they never meet.
  let badgeTop = lowestLabel.length > 0 ? Math.max(RING + 8, ...lowestLabel) + 12 : MAIN_Y + RING + 22;
  for (const branch of branches) {
    const from = placed.find((s) => s.id === branch.track.branchesFrom);
    if (!from || branch.stations.length === 0) continue;
    const stationSpacing = Math.min(spacing || MAX_SPACING, (from.x - endX) / branch.stations.length);
    const drawn = placeBranch(branch, from, stationSpacing, badgeTop);
    parts.stations.push(...drawn.stations);
    parts.lines.push(drawn.line);
    parts.badges.push(drawn.badge);
    badgeTop = Math.max(...parts.stations.map((s) => Math.max(s.y + RING + 8, s.label.box[3]))) + 12;
  }

  return assembleLayout(parts, direction);
}

/**
 * How wide a label may be. All labels of a line go on one side of it if every title can be split
 * to fit there. If not, they take turns above and below, and each has twice the room.
 */
function labelMax(stations: MapStationInput[], spacing: number): number {
  const oneSide = spacing - LABEL_SPACE;
  const fits = stations.every((s) => labelWidth(wrapTitle(s.title, SIZES, oneSide), s.subSample, SIZES) <= oneSide);
  return fits ? oneSide : 2 * spacing - LABEL_SPACE;
}

/** Label block for a station centred at x, above or below y. */
function labelBeside(side: Side, x: number, y: number, titleLines: string[], subSample: string): StationLabel {
  const lineHeight = titleLineHeight(SIZES);
  let titleY: number[];
  let subY: number;
  if (side === "above") {
    subY = y - LABEL_GAP - 4;
    const lastTitle = subY - SIZES.sub - 8;
    titleY = titleLines.map((_, i) => lastTitle - (titleLines.length - 1 - i) * lineHeight);
  } else {
    const firstTitle = y + LABEL_GAP + SIZES.title * 0.85;
    titleY = titleLines.map((_, i) => firstTitle + i * lineHeight);
    subY = titleY[titleY.length - 1] + SIZES.sub + 8;
  }
  const halfWidth = labelWidth(titleLines, subSample, SIZES) / 2;
  const box: Box = [x - halfWidth, titleY[0] - SIZES.title * 0.95, x + halfWidth, subY + SIZES.sub * 0.35];
  return { x, titleY, titleLines, subY, anchor: "middle", box };
}

/** Labels go above the line when there is room, then below, clear of the lines that drop from it. */
function placeMainStations(stations: MapStationInput[], startX: number, spacing: number, interchangeIds: Set<string | undefined>): PlacedStation[] {
  const oneLine = spacing > 0 ? spacing - 16 : 140;
  const max = Math.max(oneLine, labelMax(stations, spacing));
  const candidates = stations.map((s, i) => {
    const x = startX - i * spacing;
    const titleLines = wrapTitle(s.title, SIZES, oneLine, max);
    return {
      station: s,
      x,
      interchange: interchangeIds.has(s.id),
      above: labelBeside("above", x, MAIN_Y, titleLines, s.subSample),
      below: labelBeside("below", x, MAIN_Y, titleLines, s.subSample),
    };
  });

  // Interchanges keep their label above (the branch line leaves downwards): reserve those first.
  const interchanges = candidates.filter((c) => c.interchange);
  const usedAbove = interchanges.map((c) => c.above.box);
  const usedBelow: Box[] = [];
  const isFree = (box: Box, used: Box[]) => !used.some((other) => boxesOverlap(other, box, LABEL_SPACE));
  const hitsDrop = (box: Box) => interchanges.some(({ x }) => x > box[0] - DROP_SPACE && x < box[2] + DROP_SPACE);

  return candidates.map(({ station, x, interchange, above, below }) => {
    let label = above;
    if (!interchange) {
      if (!isFree(above.box, usedAbove) && isFree(below.box, usedBelow) && !hitsDrop(below.box)) label = below;
      (label === above ? usedAbove : usedBelow).push(label.box);
    }
    return { id: station.id, track: station.track, x, y: MAIN_Y, interchange, label };
  });
}

/** Labels go below the branch unless they would meet the previous one there. */
function chooseSides(spans: Span[], dropX: number): Side[] {
  const used: Record<Side, Span[]> = { above: [], below: [] };
  const clashes = (span: Span, side: Side) => used[side].some((other) => span[0] < other[1] + LABEL_SPACE && other[0] < span[1] + LABEL_SPACE);
  const hitsDrop = (span: Span) => dropX > span[0] - DROP_SPACE && dropX < span[1] + DROP_SPACE;
  return spans.map((span) => {
    const side: Side = clashes(span, "below") && !clashes(span, "above") && !hitsDrop(span) ? "above" : "below";
    used[side].push(span);
    return side;
  });
}

function placeBranch(
  { track, stations }: Branch,
  from: PlacedStation,
  spacing: number,
  badgeTop: number
): { stations: PlacedStation[]; line: MapLine; badge: MapBadge } {
  const max = labelMax(stations, spacing);
  const labels = stations.map((s, i) => {
    const x = from.x - (i + 1) * spacing;
    const titleLines = wrapTitle(s.title, SIZES, Math.min(max, Math.max(spacing - 16, 120)), max);
    const width = labelWidth(titleLines, s.subSample, SIZES);
    return { x, titleLines, span: [x - width / 2, x + width / 2] as Span };
  });
  const sides = chooseSides(labels.map((l) => l.span), from.x);

  // The line's height depends on the labels above it, so sides are chosen first.
  const heightsAbove = labels.flatMap(({ titleLines }, i) =>
    sides[i] === "above" ? [-labelBeside("above", 0, 0, titleLines, stations[i].subSample).box[1]] : []
  );
  const roomAbove = heightsAbove.length > 0 ? Math.max(...heightsAbove) : RING + 8;
  const badgeY = badgeTop + BADGE_HEIGHT / 2;
  const badgeBottom = badgeY + BADGE_HEIGHT / 2;
  const y = Math.max(badgeBottom + roomAbove + 18, badgeBottom + 60, MAIN_Y + 150);
  const width = badgeWidth(track.name);

  return {
    stations: stations.map((s, i) => {
      const { x, titleLines } = labels[i];
      return { id: s.id, track: s.track, x, y, interchange: false, label: labelBeside(sides[i], x, y, titleLines, s.subSample) };
    }),
    line: trackLine(track, [[from.x, MAIN_Y], [from.x, y], [labels[labels.length - 1].x, y]], 44),
    badge: { track: track.id, name: track.name, x: from.x + width / 2 + 22, y: badgeY, width },
  };
}
