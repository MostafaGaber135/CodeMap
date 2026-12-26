import { narrowLayout, twoColumnLayout } from "./columns";
import type { Direction, MapLayout, MapStationInput, MapTrackInput } from "./types";
import { wideLayout } from "./wide";

type Layout = (tracks: MapTrackInput[], stations: MapStationInput[], direction: Direction) => MapLayout;

/** Every way the map is drawn, from the least room to the most. */
export const mapLayouts = {
  oneColumn: narrowLayout,
  twoColumns: twoColumnLayout,
  compact: (...input) => wideLayout(...input, 860),
  wide: (...input) => wideLayout(...input, 1000),
  widest: (...input) => wideLayout(...input, 1420),
} satisfies Record<string, Layout>;
