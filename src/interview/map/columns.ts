import { assembleLayout, BADGE_HEIGHT, RING, splitTracks, trackLine } from "./assemble";
import { badgeWidth, labelWidth, titleLineHeight, wrapTitle } from "./measure";
import type { Box, Direction, MapLayout, MapStationInput, MapTrackInput, PlacedStation, StationLabel } from "./types";

// The vertical maps: lines run top to bottom, and the main line is on the right with its labels
// to the left. The branch runs beside the main line where there is room for a second column, and
// on a phone it goes down past the main line and has its stations below it.

const EDGE = 8;
const SIZES = { title: 17, sub: 15 };
/** The lines keep this distance from the edge of the map. */
const LINE_X = 36;
const LABEL_GAP = 37;
const ROW_GAP = 100;
/** Free space between the labels of two stations, and where a branch line passes between them. */
const LABEL_SPACE = 10;
const LINE_SPACE = 32;
const BADGE_Y = 14;
const CORNER = 26;

/** Which way a line's labels grow from it. */
type Growth = "left" | "right";

/** One column, for phones. */
export function narrowLayout(tracks: MapTrackInput[], stations: MapStationInput[], direction: Direction): MapLayout {
  return columnLayout(tracks, stations, direction, 320, "below");
}

/** The lines side by side, for a phone on its side or a small tablet. */
export function twoColumnLayout(tracks: MapTrackInput[], stations: MapStationInput[], direction: Direction): MapLayout {
  return columnLayout(tracks, stations, direction, 640, "beside");
}

function columnLayout(
  tracks: MapTrackInput[],
  stations: MapStationInput[],
  direction: Direction,
  width: number,
  branchPlace: "beside" | "below"
): MapLayout {
  const { main, mainStations, branches, interchangeIds } = splitTracks(tracks, stations);
  const mainX = width - LINE_X;
  const branchX = branchPlace === "beside" ? Math.round(width * 0.46) : LINE_X;

  // Main line labels end where the branch, or its stations, run beside them.
  const besideMain = branches.length === 0 ? EDGE : branchX + (branchPlace === "beside" ? RING : 5) + 12;
  const firstY = BADGE_Y + BADGE_HEIGHT / 2 + 30 + RING;
  const placed = placeColumn(mainStations, mainX, firstY, "left", mainX - LABEL_GAP - besideMain, interchangeIds);

  const badge = badgeWidth(main.name);
  const parts = {
    stations: [...placed],
    lines: [trackLine(main, [[mainX, BADGE_Y + BADGE_HEIGHT / 2], [mainX, placed.at(-1)?.y ?? firstY]])],
    badges: [{ track: main.id, name: main.name, x: width - EDGE - badge / 2, y: BADGE_Y, width: badge }],
    width,
    sizes: SIZES,
  };

  for (const { track, stations: branchStations } of branches) {
    const at = placed.findIndex((s) => s.id === track.branchesFrom);
    if (at < 0 || branchStations.length === 0) continue;
    const from = placed[at];
    const next = placed.at(at + 1);
    // The line leaves between this station's label and the next one's.
    const turnY = next ? Math.round((lowest(from) + highest(next)) / 2) : from.y + ROW_GAP / 2;
    const name = { track: track.id, name: track.name, x: branchX, width: badgeWidth(track.name) };

    let badgeY = turnY;
    if (branchPlace === "below") badgeY = Math.max(...parts.stations.map(lowest)) + LABEL_SPACE + BADGE_HEIGHT / 2;
    const startY = Math.max(branchPlace === "beside" && next ? next.y : 0, badgeY + BADGE_HEIGHT / 2 + LABEL_SPACE + RING);
    const [growth, labelMax] =
      branchPlace === "beside" ? (["left", branchX - LABEL_GAP - EDGE] as const) : (["right", width - EDGE - branchX - LABEL_GAP] as const);
    const column = placeColumn(branchStations, branchX, startY, growth, labelMax);

    parts.stations.push(...column);
    // Beside the main line, the branch's badge lies over its second corner, which must fit under it.
    const underBadge = BADGE_HEIGHT / 2 - 2;
    const corners = branchPlace === "beside" ? [CORNER, underBadge] : [CORNER, CORNER];
    parts.lines.push(trackLine(track, [[mainX, from.y], [mainX, turnY], [branchX, turnY], [branchX, column[column.length - 1].y]], ...corners));
    parts.badges.push({ ...name, y: badgeY });
  }

  return assembleLayout(parts, direction);
}

const lowest = ({ y, label }: PlacedStation) => Math.max(label.box[3], y + RING);
const highest = ({ y, label }: PlacedStation) => Math.min(label.box[1], y - RING);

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
    const place = (): PlacedStation => ({
      id: s.id,
      track: s.track,
      x,
      y,
      interchange: interchangeIds?.has(s.id) ?? false,
      label: labelBeside(growth, x, y, s, labelMax),
    });
    const previous = placed.at(-1);
    if (previous) {
      const space = previous.interchange ? LINE_SPACE : LABEL_SPACE;
      y += Math.max(0, Math.ceil(lowest(previous) + space - highest(place())));
    }
    placed.push(place());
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
