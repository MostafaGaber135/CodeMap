import { trackName, type TrackId } from "../../content";

/** The technology name on the colour of its line, as on the map. */
export function LineBadge({ track, className = "" }: { track: TrackId; className?: string }) {
  const color = track === "javascript" ? "bg-js" : "bg-react";
  return (
    <span dir="ltr" className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs font-medium text-surface ${color} ${className}`}>
      {trackName(track)}
    </span>
  );
}
