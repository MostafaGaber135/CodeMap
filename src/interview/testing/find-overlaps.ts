import { BADGE_HEIGHT, RING } from "../map/assemble";
import { boxesOverlap } from "../map/measure";
import type { Box, MapLayout } from "../map/types";

/** Every pair of things that overlap: label/label, label/station, label/badge. */
export function findOverlaps(layout: MapLayout): string[] {
  const problems: string[] = [];
  const items: { name: string; box: Box }[] = [];
  for (const s of layout.stations) {
    items.push({ name: `label ${s.id}`, box: s.label.box });
    items.push({ name: `station ${s.id}`, box: [s.x - RING, s.y - RING, s.x + RING, s.y + RING] });
  }
  for (const b of layout.badges) {
    items.push({ name: `badge ${b.track}`, box: [b.x - b.width / 2, b.y - BADGE_HEIGHT / 2, b.x + b.width / 2, b.y + BADGE_HEIGHT / 2] });
  }
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i];
      const b = items[j];
      if (a.name.split(" ")[1] === b.name.split(" ")[1] && a.name !== b.name) continue; // a station and its own label
      if (boxesOverlap(a.box, b.box, 4)) problems.push(`${a.name} overlaps ${b.name}`);
    }
  }
  // Labels must not sit on a line either.
  for (const l of layout.lines) {
    for (let i = 0; i + 1 < l.points.length; i++) {
      const [x1, y1] = l.points[i];
      const [x2, y2] = l.points[i + 1];
      const seg: Box = [Math.min(x1, x2) - 5, Math.min(y1, y2) - 5, Math.max(x1, x2) + 5, Math.max(y1, y2) + 5];
      for (const s of layout.stations) {
        if (boxesOverlap(s.label.box, seg, 2)) problems.push(`label ${s.id} crosses the ${l.track} line`);
      }
    }
  }
  const [vx, , vw] = layout.viewBox;
  for (const it of items) {
    if (it.box[0] < vx || it.box[2] > vx + vw) problems.push(`${it.name} is outside the map`);
  }
  return problems;
}
