import type { TrackId } from "../content/types";

export type Direction = "rtl" | "ltr";
export type Point = [x: number, y: number];
export type Box = [left: number, top: number, right: number, bottom: number];

export interface MapTrackInput {
  id: TrackId;
  /** Technology name shown on the line's badge. */
  name: string;
  /** Station of the main line where this line branches off. Omit for the main line. */
  branchesFrom?: string;
}

export interface MapStationInput {
  id: string;
  track: TrackId;
  title: string;
  /** The longest progress text this station can show, e.g. "12 of 12 · Next". */
  subSample: string;
}

export interface TextSizes {
  title: number;
  sub: number;
}

export interface StationLabel {
  x: number;
  /** Baselines of the title lines. */
  titleY: number[];
  titleLines: string[];
  subY: number;
  anchor: "start" | "middle" | "end";
  /** Used for collision checks. */
  box: Box;
}

export interface PlacedStation {
  id: string;
  track: TrackId;
  x: number;
  y: number;
  interchange: boolean;
  label: StationLabel;
}

export interface MapLine {
  track: TrackId;
  /** The SVG path. */
  d: string;
  /** The corners before rounding, used by the overlap check. */
  points: Point[];
}

export interface MapBadge {
  track: TrackId;
  name: string;
  x: number;
  y: number;
  width: number;
}

export interface MapLayout {
  viewBox: [x: number, y: number, width: number, height: number];
  lines: MapLine[];
  badges: MapBadge[];
  stations: PlacedStation[];
  titleSize: number;
  subSize: number;
  direction: Direction;
}
