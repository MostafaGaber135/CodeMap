import type { Direction, MapBadge, MapLayout, MapLine, MapStationInput, MapTrackInput, PlacedStation, Point, TextSizes } from "./types";

// What the wide and narrow layouts share. Both compute everything for right-to-left reading;
// assembleLayout() mirrors the result for left-to-right.

/** Radius of the progress ring around a station. */
export const RING = 27;
/** Distance from a station's centre to its label. */
export const LABEL_GAP = 40;
export const BADGE_HEIGHT = 28;
const MARGIN = 12;

export interface Branch {
  track: MapTrackInput;
  stations: MapStationInput[];
}

/** The main line, the lines that branch off it, and the stations where they do. */
export function splitTracks(tracks: MapTrackInput[], stations: MapStationInput[]) {
  const stationsOf = (track: MapTrackInput) => stations.filter((s) => s.track === track.id);
  const main = tracks.find((t) => !t.branchesFrom) ?? tracks[0];
  const branchTracks = tracks.filter((t) => t !== main && t.branchesFrom);
  const branches: Branch[] = branchTracks.map((track) => ({ track, stations: stationsOf(track) }));
  return {
    main,
    mainStations: stationsOf(main),
    branches,
    interchangeIds: new Set(branchTracks.map((t) => t.branchesFrom)),
  };
}

const round = (n: number) => Math.round(n * 10) / 10;

/** A path through points, with rounded corners. */
function roundedPath(points: Point[], radius: number): string {
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const [nx, ny] = points[i + 1];
    const inLen = Math.hypot(cx - px, cy - py);
    const outLen = Math.hypot(nx - cx, ny - cy);
    const r = Math.min(radius, inLen / 2, outLen / 2);
    const ax = cx - ((cx - px) / inLen) * r;
    const ay = cy - ((cy - py) / inLen) * r;
    const bx = cx + ((nx - cx) / outLen) * r;
    const by = cy + ((ny - cy) / outLen) * r;
    d += ` L ${round(ax)} ${round(ay)} Q ${cx} ${cy} ${round(bx)} ${round(by)}`;
  }
  const last = points[points.length - 1];
  return `${d} L ${last[0]} ${last[1]}`;
}

export function trackLine(track: MapTrackInput, points: Point[], cornerRadius = 0): MapLine {
  return { track: track.id, d: roundedPath(points, cornerRadius), points };
}

interface Parts {
  stations: PlacedStation[];
  lines: MapLine[];
  badges: MapBadge[];
  width: number;
  sizes: TextSizes;
}

/** Fits the view box around the parts and turns them to the reading direction. */
export function assembleLayout({ stations, lines, badges, width, sizes }: Parts, direction: Direction): MapLayout {
  const tops = [...stations.map((s) => Math.min(s.label.box[1], s.y - RING - 6)), ...badges.map((b) => b.y - BADGE_HEIGHT / 2)];
  const bottoms = [...stations.map((s) => Math.max(s.label.box[3], s.y + RING + 6)), ...badges.map((b) => b.y + BADGE_HEIGHT / 2)];
  const top = Math.floor(Math.min(...tops) - MARGIN);
  const bottom = Math.ceil(Math.max(...bottoms) + MARGIN);
  const layout: MapLayout = {
    viewBox: [0, top, width, bottom - top],
    lines,
    badges,
    stations,
    titleSize: sizes.title,
    subSize: sizes.sub,
    direction: "rtl",
  };
  return direction === "rtl" ? layout : mirror(layout);
}

/** Left-to-right version: x becomes width - x. Logical anchors stay the same. */
function mirror(layout: MapLayout): MapLayout {
  const width = layout.viewBox[2];
  const flip = (x: number) => round(width - x);
  return {
    ...layout,
    lines: layout.lines.map((line) => ({
      ...line,
      points: line.points.map(([x, y]): Point => [flip(x), y]),
      d: line.d.replace(/([MLQ]) ([-\d.]+) ([-\d.]+)(?: ([-\d.]+) ([-\d.]+))?/g, (_, cmd, x1, y1, x2, y2) =>
        x2 === undefined ? `${cmd} ${flip(+x1)} ${y1}` : `${cmd} ${flip(+x1)} ${y1} ${flip(+x2)} ${y2}`
      ),
    })),
    badges: layout.badges.map((badge) => ({ ...badge, x: flip(badge.x) })),
    stations: layout.stations.map((station) => {
      const { label } = station;
      const [left, top, right, bottom] = label.box;
      return {
        ...station,
        x: flip(station.x),
        label: { ...label, x: flip(label.x), box: [flip(right), top, flip(left), bottom] },
      };
    }),
    direction: "ltr",
  };
}
