import { trackName, type TrackId } from "../../content";
import { trackColors } from "./track-colors";

/** The technology name on the colour of its line, as on the map. */
export function LineBadge({ track, className = "" }: { track: TrackId; className?: string }) {
  return (
    <span dir="ltr" className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs font-medium text-surface ${trackColors[track].background} ${className}`}>
      {trackName(track)}
    </span>
  );
}
