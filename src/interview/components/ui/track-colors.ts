import type { TrackId } from "../../content";

/** Each line's colour: as Tailwind classes, written out in full so Tailwind finds them, and for SVG. */
export const trackColors: Record<TrackId, { background: string; border: string; svg: string }> = {
  javascript: { background: "bg-js", border: "border-js", svg: "var(--js)" },
  react: { background: "bg-react", border: "border-react", svg: "var(--react)" },
};
