import { assembleLayout, BADGE_HEIGHT, LABEL_GAP, RING, splitTracks, trackLine } from "./assemble";
import { badgeWidth, labelWidth, titleLineHeight, wrapTitle } from "./measure";
import type { Box, Direction, MapLayout, MapStationInput, MapTrackInput, PlacedStation, StationLabel } from "./types";

// The phone map: lines run top to bottom, and the branch continues below the main line. The main
// line is on the right with its labels to the left; the branch is the other way round.

const WIDTH = 360;
const EDGE = 8;
const SIZES = { title: 17, sub: 14 };
const MAIN_X = WIDTH - 44;
const BRANCH_X = 44;
const ROW_GAP = 100;
/** Free space between the labels of two stations. */
const LABEL_SPACE = 10;
const BADGE_Y = 14;

/** Which way a line's labels grow from it. */
type Growth = "left" | "right";

export function narrowLayout(tracks: MapTrackInput[], stations: MapStationInput[], direction: Direction): MapLayout {
  const { main, mainStations, branches, interchangeIds } = splitTracks(tracks, stations);

  // Main line labels sit between the line and the branch line that runs beside them.
  const branchBadgeRoom = Math.max(0, ...branches.map((b) => badgeWidth(b.track.name) / 2)) + 14;
  const mainLabelMax = MAIN_X - LABEL_GAP - (branches.length ? BRANCH_X + branchBadgeRoom : EDGE);
  const firstY = BADGE_Y + BADGE_HEIGHT / 2 + 30 + RING;
  const placed = placeColumn(mainStations, MAIN_X, firstY, "left", mainLabelMax, interchangeIds);

  const badge = badgeWidth(main.name);
  const parts = {
    stations: placed,
    lines: [trackLine(main, [[MAIN_X, BADGE_Y + BADGE_HEIGHT / 2], [MAIN_X, placed.at(-1)?.y ?? firstY]])],
    badges: [{ track: main.id, name: main.name, x: WIDTH - EDGE - badge / 2, y: BADGE_Y, width: badge }],
    width: WIDTH,
    sizes: SIZES,
  };

  for (const branch of branches) {
    const from = placed.find((s) => s.id === branch.track.branchesFrom);
    if (!from || branch.stations.length === 0) continue;
    const turnY = from.y + ROW_GAP / 2;
    const startY = Math.max(...parts.stations.map((s) => s.y)) + ROW_GAP;
    const column = placeColumn(branch.stations, BRANCH_X, startY, "right", WIDTH - EDGE - BRANCH_X - LABEL_GAP);
    parts.stations.push(...column);
    parts.lines.push(
      trackLine(branch.track, [[MAIN_X, from.y], [MAIN_X, turnY], [BRANCH_X, turnY], [BRANCH_X, column[column.length - 1].y]], 26)
    );
    parts.badges.push({
      track: branch.track.id,
      name: branch.track.name,
      x: BRANCH_X,
      y: Math.round((turnY + column[0].y - RING) / 2),
      width: badgeWidth(branch.track.name),
    });
  }

  return assembleLayout(parts, direction);
}

/** Stations of one line, one row each, moved down where a label would meet the one above it. */
function placeColumn(
  stations: MapStationInput[],
  x: number,
  startY: number,
  growth: Growth,
  labelMax: number,
  interchangeIds?: Set<string | undefined>
): PlacedStation[] {
  const placed: PlacedStation[] = [];
  let y = startY;
  for (const s of stations) {
    const previous = placed.at(-1);
    if (previous) {
      const overlap = previous.label.box[3] + LABEL_SPACE - labelBeside(growth, x, y, s, labelMax).box[1];
      if (overlap > 0) y += overlap;
    }
    placed.push({ id: s.id, track: s.track, x, y, interchange: interchangeIds?.has(s.id) ?? false, label: labelBeside(growth, x, y, s, labelMax) });
    y += ROW_GAP;
  }
  return placed;
}

/** Label block beside a station, centred on it vertically. */
function labelBeside(growth: Growth, stationX: number, y: number, station: MapStationInput, max: number): StationLabel {
  const titleLines = wrapTitle(station.title, SIZES, max);
  const lineHeight = titleLineHeight(SIZES);
  const blockHeight = (titleLines.length - 1) * lineHeight + SIZES.sub + 8;
  const firstTitle = y - blockHeight / 2 + SIZES.title * 0.35;
  const titleY = titleLines.map((_, i) => firstTitle + i * lineHeight);
  const subY = titleY[titleY.length - 1] + SIZES.sub + 8;
  const width = labelWidth(titleLines, station.subSample, SIZES);
  const x = growth === "left" ? stationX - LABEL_GAP : stationX + LABEL_GAP;
  const [left, right] = growth === "left" ? [x - width, x] : [x, x + width];
  const box: Box = [left, titleY[0] - SIZES.title * 0.95, right, subY + SIZES.sub * 0.35];
  // In right-to-left text, "start" is the right edge: text grows to the left.
  return { x, titleY, titleLines, subY, anchor: growth === "left" ? "start" : "end", box };
}
