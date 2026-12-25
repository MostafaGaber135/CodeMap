// Computes the transit map from the list of stations, so it stays tidy as stations are added.
// Pure and DOM-free: unit-tested for overlapping labels with a 12-station map.
//
// Two shapes:
//   wide   (desktop) the main line runs along the reading direction; a branch line drops below
//          it from its interchange station and runs the same way.
//   narrow (phones)  lines run top to bottom; the branch continues below the main line.
// Everything is computed for right-to-left reading and mirrored for left-to-right.

export interface MapTrackInput {
  id: string;
  /** Technology name shown on the line's badge. */
  name: string;
  /** Station of the main line where this line branches off. Omit for the main line. */
  branchesFrom?: string;
}

export interface MapStationInput {
  id: string;
  track: string;
  title: string;
  /** The longest progress text this station can show, e.g. "12 of 12 · Next". */
  subSample: string;
}

export type Anchor = "start" | "middle" | "end";

export interface StationLabel {
  x: number;
  /** Baselines of the title lines. */
  titleY: number[];
  titleLines: string[];
  subY: number;
  anchor: Anchor;
  /** Box used for collision checks: left, top, right, bottom. */
  box: [number, number, number, number];
}

export interface PlacedStation {
  id: string;
  track: string;
  x: number;
  y: number;
  interchange: boolean;
  label: StationLabel;
}

export interface MapLayout {
  viewBox: [number, number, number, number];
  /** `points` are the corners before rounding, used by the overlap check. */
  lines: { track: string; d: string; points: [number, number][] }[];
  badges: { track: string; name: string; x: number; y: number; width: number }[];
  stations: PlacedStation[];
  titleSize: number;
  subSize: number;
  direction: "rtl" | "ltr";
}

const RING = 27; // progress ring radius
const CLEAR = 40; // distance from a station's centre to its label
const BADGE_H = 28;

/** A generous estimate of text width in SVG units. Wider than reality is safe; narrower is not. */
export function textWidth(text: string, size: number): number {
  let w = 0;
  for (const ch of text) {
    if (ch === " " || ch === " ") w += 0.3;
    else if (/[A-Z]/.test(ch)) w += 0.66;
    else if (/[a-z0-9]/.test(ch)) w += 0.56;
    else if (/[؀-ۿ]/.test(ch)) w += 0.52;
    else w += 0.45;
  }
  return w * size;
}

export function badgeWidth(name: string): number {
  return name.length * 8.6 + 24;
}

/** Splits a title into at most two lines that fit `max`. A single word longer than max stays whole. */
export function wrapTitle(title: string, size: number, max: number): string[] {
  if (textWidth(title, size) <= max) return [title];
  const words = title.split(" ");
  let best: string[] = [title];
  let bestWidth = Infinity;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const widest = Math.max(...lines.map((l) => textWidth(l, size)));
    if (widest < bestWidth) {
      best = lines;
      bestWidth = widest;
    }
  }
  return best;
}

function overlaps(a: [number, number, number, number], b: [number, number, number, number], pad = 0): boolean {
  return a[0] < b[2] + pad && b[0] < a[2] + pad && a[1] < b[3] + pad && b[1] < a[3] + pad;
}

/** A path through points, with rounded corners. */
function roundedPath(points: [number, number][], radius: number): string {
  if (points.length < 2) return "";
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

const round = (n: number) => Math.round(n * 10) / 10;

function line(track: string, points: [number, number][], radius: number) {
  return { track, d: roundedPath(points, radius), points };
}

interface Ctx {
  tracks: MapTrackInput[];
  stations: MapStationInput[];
  main: MapTrackInput;
  branches: MapTrackInput[];
}

function context(tracks: MapTrackInput[], stations: MapStationInput[]): Ctx {
  const main = tracks.find((t) => !t.branchesFrom) ?? tracks[0];
  return { tracks, stations, main, branches: tracks.filter((t) => t !== main && t.branchesFrom) };
}

/** Label block for a station centred at x, above or below y. */
function blockAround(
  x: number,
  y: number,
  side: "above" | "below",
  lines: string[],
  subSample: string,
  titleSize: number,
  subSize: number
): StationLabel {
  const lineH = Math.round(titleSize * 1.3);
  const width = Math.max(...lines.map((l) => textWidth(l, titleSize)), textWidth(subSample, subSize));
  let titleY: number[];
  let subY: number;
  if (side === "above") {
    subY = y - CLEAR - 4;
    const lastTitle = subY - subSize - 8;
    titleY = lines.map((_, i) => lastTitle - (lines.length - 1 - i) * lineH);
  } else {
    const firstTitle = y + CLEAR + titleSize * 0.85;
    titleY = lines.map((_, i) => firstTitle + i * lineH);
    subY = titleY[titleY.length - 1] + subSize + 8;
  }
  const top = (titleY[0] ?? subY) - titleSize * 0.95;
  const bottom = subY + subSize * 0.35;
  return { x, titleY, titleLines: lines, subY, anchor: "middle", box: [x - width / 2, top, x + width / 2, bottom] };
}

// ---- Wide ------------------------------------------------------------------------------------

const WIDE_W = 1000;

export function wideLayout(
  tracks: MapTrackInput[],
  stations: MapStationInput[],
  direction: "rtl" | "ltr",
  titleSize = 19,
  subSize = 15
): MapLayout {
  const ctx = context(tracks, stations);
  const mainStations = stations.filter((s) => s.track === ctx.main.id);
  const badgeW = badgeWidth(ctx.main.name);

  // Right-to-left coordinates: the line starts at the right edge and runs left.
  const startX = WIDE_W - 10 - badgeW - 30 - RING; // first station, clear of the badge
  const longest = Math.max(...stations.map((s) => textWidth(s.title, titleSize)), 120);
  const endX = Math.min(WIDE_W / 2, Math.max(70, Math.min(longest, 240) / 2 + 10));
  const n = mainStations.length;
  const spacing = n > 1 ? Math.min(230, (startX - endX) / (n - 1)) : 0;
  const mainY = 0;

  const placed: PlacedStation[] = [];
  const aboveBoxes: StationLabel["box"][] = [];
  const belowBoxes: StationLabel["box"][] = [];
  const interchangeIds = new Set(ctx.branches.map((b) => b.branchesFrom!));
  // A label may use the room up to its neighbours, on both sides when they sit on the other side.
  const maxLabel = Math.max(spacing * 2 - 24, 140);

  const dropXs: number[] = [];
  mainStations.forEach((s, i) => {
    const x = startX - i * spacing;
    if (interchangeIds.has(s.id)) dropXs.push(x);
  });

  const titleMax = Math.min(maxLabel, spacing > 0 ? spacing - 16 : 400);
  // Interchanges keep their label above (the branch line leaves downwards): reserve those first.
  mainStations.forEach((s, i) => {
    if (!interchangeIds.has(s.id)) return;
    const x = startX - i * spacing;
    aboveBoxes.push(blockAround(x, mainY, "above", wrapTitle(s.title, titleSize, titleMax), s.subSample, titleSize, subSize).box);
  });

  mainStations.forEach((s, i) => {
    const x = startX - i * spacing;
    const interchange = interchangeIds.has(s.id);
    const lines = wrapTitle(s.title, titleSize, Math.min(maxLabel, spacing > 0 ? spacing - 16 : 400));
    const above = blockAround(x, mainY, "above", lines, s.subSample, titleSize, subSize);
    const below = blockAround(x, mainY, "below", lines, s.subSample, titleSize, subSize);
    const hitsDrop = (b: StationLabel["box"]) => dropXs.some((dx) => dx > b[0] - 14 && dx < b[2] + 14);
    const aboveFree = interchange || !aboveBoxes.some((b) => overlaps(b, above.box, 12));
    const belowFree = !belowBoxes.some((b) => overlaps(b, below.box, 12)) && !hitsDrop(below.box);
    let label: StationLabel;
    if (aboveFree || interchange) label = above;
    else if (belowFree) label = below;
    else label = blockAround(x, mainY, "above", wrapTitle(s.title, titleSize, spacing - 16), s.subSample, titleSize, subSize);
    if (!interchange) (label.titleY[0] < mainY ? aboveBoxes : belowBoxes).push(label.box);
    placed.push({ id: s.id, track: s.track, x, y: mainY, interchange: interchangeIds.has(s.id), label });
  });

  const lines: MapLayout["lines"] = [];
  const badges: MapLayout["badges"] = [];
  const firstX = placed[0]?.x ?? startX;
  const lastX = placed[placed.length - 1]?.x ?? startX;
  const badgeX = WIDE_W - 10 - badgeW / 2;
  lines.push(line(ctx.main.id, [[badgeX, mainY], [Math.min(lastX, firstX), mainY]], 0));
  badges.push({ track: ctx.main.id, name: ctx.main.name, x: badgeX, y: mainY, width: badgeW });

  let below = Math.max(RING + 8, ...belowBoxes.map((b) => b[3]));
  for (const branch of ctx.branches) {
    const from = placed.find((p) => p.id === branch.branchesFrom);
    const branchStations = stations.filter((s) => s.track === branch.id);
    if (!from || branchStations.length === 0) continue;
    const bSpacing = Math.min(spacing || 230, (from.x - endX) / branchStations.length);
    const xs = branchStations.map((_, j) => from.x - (j + 1) * bSpacing);
    const maxB = bSpacing - 16;
    const bLabels = branchStations.map((s, j) => {
      const linesB = wrapTitle(s.title, titleSize, Math.max(maxB, 120));
      return { s, x: xs[j], lines: linesB };
    });
    // Decide sides first (below unless it collides with the previous one), then the line's height.
    const sides: ("above" | "below")[] = [];
    const prevBelow: number[][] = [];
    const prevAbove: number[][] = [];
    for (const { s, x, lines: l } of bLabels) {
      const w = Math.max(...l.map((t) => textWidth(t, titleSize)), textWidth(s.subSample, subSize));
      const span = [x - w / 2, x + w / 2];
      const clashBelow = prevBelow.some((p) => span[0] < p[1] + 12 && p[0] < span[1] + 12);
      const clashAbove = prevAbove.some((p) => span[0] < p[1] + 12 && p[0] < span[1] + 12) || (from.x > span[0] - 14 && from.x < span[1] + 14);
      const side = !clashBelow || clashAbove ? "below" : "above";
      sides.push(side);
      (side === "below" ? prevBelow : prevAbove).push(span);
    }
    const needsAbove = sides.includes("above");
    const aboveH = needsAbove
      ? Math.max(
          ...bLabels.map((b, j) =>
            sides[j] === "above" ? -(blockAround(0, 0, "above", b.lines, b.s.subSample, titleSize, subSize).box[1]) : 0
          )
        )
      : RING + 8;
    // The line's badge sits on the drop, under the lowest main-line label, so they never meet.
    const badgeY = belowBoxes.length ? below + 12 + BADGE_H / 2 : mainY + RING + 22 + BADGE_H / 2;
    const badgeBottom = badgeY + BADGE_H / 2;
    const branchY = Math.max(badgeBottom + aboveH + 18, badgeBottom + 60, mainY + 150);
    const turnY = branchY;
    lines.push(
      line(
        branch.id,
        [
          [from.x, mainY],
          [from.x, turnY],
          [xs[xs.length - 1], turnY],
        ],
        44
      )
    );
    const bw = badgeWidth(branch.name);
    badges.push({ track: branch.id, name: branch.name, x: from.x + bw / 2 + 22, y: badgeY, width: bw });
    bLabels.forEach(({ s, x, lines: l }, j) => {
      const label = blockAround(x, branchY, sides[j], l, s.subSample, titleSize, subSize);
      placed.push({ id: s.id, track: s.track, x, y: branchY, interchange: false, label });
    });
    below = Math.max(...placed.map((p) => Math.max(p.y + RING + 8, p.label.box[3])));
  }

  return finish(placed, lines, badges, WIDE_W, direction, titleSize, subSize);
}

// ---- Narrow ----------------------------------------------------------------------------------

const NARROW_W = 360;

export function narrowLayout(
  tracks: MapTrackInput[],
  stations: MapStationInput[],
  direction: "rtl" | "ltr",
  titleSize = 17,
  subSize = 14
): MapLayout {
  const ctx = context(tracks, stations);
  const mainX = NARROW_W - 44; // right side in right-to-left
  const branchX = 44;
  const rowGap = 100;
  const lineH = Math.round(titleSize * 1.3);
  const badgeW = badgeWidth(ctx.main.name);
  const badgeY = 14;
  const firstY = badgeY + BADGE_H / 2 + 30 + RING;

  const placed: PlacedStation[] = [];
  const lines: MapLayout["lines"] = [];
  const badges: MapLayout["badges"] = [];
  const interchangeIds = new Set(ctx.branches.map((b) => b.branchesFrom!));

  // Main line labels sit between the line and the branch line that runs beside them.
  const branchBadgeRoom = Math.max(0, ...ctx.branches.map((b) => badgeWidth(b.name) / 2)) + 14;
  const mainLabelMax = mainX - CLEAR - (ctx.branches.length ? branchX + branchBadgeRoom : 8);

  const sideLabel = (x: number, y: number, grow: "left" | "right", s: MapStationInput, max: number): StationLabel => {
    const l = wrapTitle(s.title, titleSize, max);
    const width = Math.max(...l.map((t) => textWidth(t, titleSize)), textWidth(s.subSample, subSize));
    const lx = grow === "left" ? x - CLEAR : x + CLEAR;
    const blockH = (l.length - 1) * lineH + subSize + 8;
    const firstTitle = y - blockH / 2 + titleSize * 0.35;
    const titleY = l.map((_, i) => firstTitle + i * lineH);
    const subY = titleY[titleY.length - 1] + subSize + 8;
    // In right-to-left text, "start" is the right edge: text grows to the left.
    const anchor: Anchor = grow === "left" ? "start" : "end";
    const box: StationLabel["box"] =
      grow === "left"
        ? [lx - width, titleY[0] - titleSize * 0.95, lx, subY + subSize * 0.35]
        : [lx, titleY[0] - titleSize * 0.95, lx + width, subY + subSize * 0.35];
    return { x: lx, titleY, titleLines: l, subY, anchor, box };
  };

  const mainStations = stations.filter((s) => s.track === ctx.main.id);
  let y = firstY;
  for (const s of mainStations) {
    const label = sideLabel(mainX, y, "left", s, mainLabelMax);
    const prev = placed[placed.length - 1];
    if (prev && label.box[1] < prev.label.box[3] + 10) {
      y += prev.label.box[3] + 10 - label.box[1];
    }
    const final = sideLabel(mainX, y, "left", s, mainLabelMax);
    placed.push({ id: s.id, track: s.track, x: mainX, y, interchange: interchangeIds.has(s.id), label: final });
    y += rowGap;
  }
  const mainLast = placed[placed.length - 1]?.y ?? firstY;
  badges.push({ track: ctx.main.id, name: ctx.main.name, x: NARROW_W - 8 - badgeW / 2, y: badgeY, width: badgeW });
  lines.push(line(ctx.main.id, [[mainX, badgeY + BADGE_H / 2], [mainX, mainLast]], 0));

  for (const branch of ctx.branches) {
    const from = placed.find((p) => p.id === branch.branchesFrom);
    const branchStations = stations.filter((s) => s.track === branch.id);
    if (!from || branchStations.length === 0) continue;
    const turnY = from.y + rowGap / 2;
    let by = Math.max(...placed.map((p) => p.y)) + rowGap;
    const start = placed.length;
    for (const s of branchStations) {
      const label = sideLabel(branchX, by, "right", s, NARROW_W - 8 - branchX - CLEAR);
      const prev = placed[placed.length - 1];
      if (placed.length > start && prev && label.box[1] < prev.label.box[3] + 10) by += prev.label.box[3] + 10 - label.box[1];
      placed.push({ id: s.id, track: s.track, x: branchX, y: by, interchange: false, label: sideLabel(branchX, by, "right", s, NARROW_W - 8 - branchX - CLEAR) });
      by += rowGap;
    }
    const lastY = placed[placed.length - 1].y;
    lines.push(
      line(
        branch.id,
        [
          [mainX, from.y],
          [mainX, turnY],
          [branchX, turnY],
          [branchX, lastY],
        ],
        26
      )
    );
    const bw = badgeWidth(branch.name);
    const firstBranchY = placed[start].y;
    badges.push({ track: branch.id, name: branch.name, x: branchX, y: Math.round((turnY + firstBranchY - RING) / 2), width: bw });
  }

  return finish(placed, lines, badges, NARROW_W, direction, titleSize, subSize);
}

// ---- Shared ----------------------------------------------------------------------------------

function finish(
  placed: PlacedStation[],
  lines: MapLayout["lines"],
  badges: MapLayout["badges"],
  width: number,
  direction: "rtl" | "ltr",
  titleSize: number,
  subSize: number
): MapLayout {
  const pad = 12;
  const tops = [...placed.map((p) => Math.min(p.label.box[1], p.y - RING - 6)), ...badges.map((b) => b.y - BADGE_H / 2)];
  const bottoms = [...placed.map((p) => Math.max(p.label.box[3], p.y + RING + 6)), ...badges.map((b) => b.y + BADGE_H / 2)];
  const top = Math.floor(Math.min(...tops) - pad);
  const bottom = Math.ceil(Math.max(...bottoms) + pad);
  const layout: MapLayout = {
    viewBox: [0, top, width, bottom - top],
    lines,
    badges,
    stations: placed,
    titleSize,
    subSize,
    direction,
  };
  return direction === "rtl" ? layout : mirror(layout);
}

/** Left-to-right version: x becomes width - x. Logical anchors stay the same. */
function mirror(layout: MapLayout): MapLayout {
  const w = layout.viewBox[2];
  const mx = (x: number) => round(w - x);
  return {
    ...layout,
    lines: layout.lines.map((l) => ({
      ...l,
      points: l.points.map(([x, y]) => [mx(x), y] as [number, number]),
      d: l.d.replace(/([MLQ]) ([-\d.]+) ([-\d.]+)(?: ([-\d.]+) ([-\d.]+))?/g, (_, cmd, x1, y1, x2, y2) =>
        x2 === undefined ? `${cmd} ${mx(+x1)} ${y1}` : `${cmd} ${mx(+x1)} ${y1} ${mx(+x2)} ${y2}`
      ),
    })),
    badges: layout.badges.map((b) => ({ ...b, x: mx(b.x) })),
    stations: layout.stations.map((s) => ({
      ...s,
      x: mx(s.x),
      label: {
        ...s.label,
        x: mx(s.label.x),
        box: [mx(s.label.box[2]), s.label.box[1], mx(s.label.box[0]), s.label.box[3]],
      },
    })),
    direction: "ltr",
  };
}

/** Every pair of things that overlap: label/label, label/station, label/badge. For tests. */
export function findOverlaps(layout: MapLayout): string[] {
  const problems: string[] = [];
  const items: { name: string; box: [number, number, number, number] }[] = [];
  for (const s of layout.stations) {
    items.push({ name: `label ${s.id}`, box: s.label.box });
    items.push({ name: `station ${s.id}`, box: [s.x - RING, s.y - RING, s.x + RING, s.y + RING] });
  }
  for (const b of layout.badges) {
    items.push({ name: `badge ${b.track}`, box: [b.x - b.width / 2, b.y - BADGE_H / 2, b.x + b.width / 2, b.y + BADGE_H / 2] });
  }
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i];
      const b = items[j];
      if (a.name.split(" ")[1] === b.name.split(" ")[1] && a.name !== b.name) continue; // a station and its own label
      if (overlaps(a.box, b.box, 4)) problems.push(`${a.name} overlaps ${b.name}`);
    }
  }
  // Labels must not sit on a line either.
  for (const l of layout.lines) {
    for (let i = 0; i + 1 < l.points.length; i++) {
      const [x1, y1] = l.points[i];
      const [x2, y2] = l.points[i + 1];
      const seg: [number, number, number, number] = [Math.min(x1, x2) - 5, Math.min(y1, y2) - 5, Math.max(x1, x2) + 5, Math.max(y1, y2) + 5];
      for (const s of layout.stations) {
        if (overlaps(s.label.box, seg, 2)) problems.push(`label ${s.id} crosses the ${l.track} line`);
      }
    }
  }
  const [vx, , vw] = layout.viewBox;
  for (const it of items) {
    if (it.box[0] < vx || it.box[2] > vx + vw) problems.push(`${it.name} is outside the map`);
  }
  return problems;
}
