import { describe, expect, it } from "vitest";
import { plain, topics } from "../content";
import { findOverlaps } from "../testing/find-overlaps";
import { mapLayouts } from "./layouts";
import type { MapStationInput, MapTrackInput } from "./types";

const tracks: MapTrackInput[] = [
  { id: "javascript", name: "JavaScript" },
  { id: "react", name: "React", branchesFrom: "closures" },
];

function stations(titles: [string, string][], sub: string): MapStationInput[] {
  return titles.map(([id, title], i) => ({ id, title, track: i < 7 && !id.startsWith("r-") ? "javascript" : "react", subSample: sub }));
}

const six = {
  ar: stations(
    [
      ["types", "الأنواع والمقارنة"],
      ["closures", "النطاق و Closures"],
      ["this", "قيمة this"],
      ["loop", "Event Loop"],
      ["r-state", "الحالة و Render"],
      ["r-effects", "useEffect والتنظيف"],
    ],
    "2 من 2  ·  التالي"
  ),
  en: stations(
    [
      ["types", "Types and equality"],
      ["closures", "Scope and closures"],
      ["this", "The value of this"],
      ["loop", "Event loop"],
      ["r-state", "State and rendering"],
      ["r-effects", "useEffect and cleanup"],
    ],
    "2 of 2  ·  Next"
  ),
};

/** As many stations as the site has. */
const twelve = {
  ar: stations(
    [
      ["types", "الأنواع والمقارنة"],
      ["closures", "النطاق و Closures"],
      ["this", "قيمة this"],
      ["loop", "Event Loop"],
      ["promises", "Promises و async"],
      ["proto", "الوراثة و Prototypes"],
      ["modules", "الوحدات و Modules"],
      ["r-state", "الحالة و Render"],
      ["r-effects", "useEffect والتنظيف"],
      ["r-memo", "الأداء و memo"],
      ["r-context", "Context والحالة المشتركة"],
      ["r-forms", "النماذج والمدخلات"],
    ],
    "12 من 12  ·  التالي"
  ),
  en: stations(
    [
      ["types", "Types and equality"],
      ["closures", "Scope and closures"],
      ["this", "The value of this"],
      ["loop", "Event loop"],
      ["promises", "Promises and async"],
      ["proto", "Prototypes"],
      ["modules", "Modules"],
      ["r-state", "State and rendering"],
      ["r-effects", "useEffect and cleanup"],
      ["r-memo", "Performance and memo"],
      ["r-context", "Context and shared state"],
      ["r-forms", "Forms and inputs"],
    ],
    "12 of 12  ·  Next"
  ),
};

const real = (locale: "ar" | "en"): MapStationInput[] =>
  topics.map((topic) => ({
    id: topic.id,
    track: topic.track,
    title: plain(topic.title, locale),
    subSample: locale === "ar" ? "12 من 12  ·  التالي" : "12 of 12  ·  Next",
  }));

describe("topic map layout", () => {
  for (const [name, set] of [
    ["6 stations", six],
    ["12 stations", twelve],
    ["the real stations", { ar: real("ar"), en: real("en") }],
  ] as const) {
    for (const locale of ["ar", "en"] as const) {
      it.each(Object.entries(mapLayouts))(`${name}, ${locale}: nothing overlaps in the %s layout`, (_, layout) => {
        expect(findOverlaps(layout(tracks, set[locale], locale === "ar" ? "rtl" : "ltr"))).toEqual([]);
      });
    }
  }

  it("has no large empty band: the desktop map is only as tall as its content", () => {
    const [, , w, h] = mapLayouts.wide(tracks, six.ar, "rtl").viewBox;
    expect(h / w).toBeLessThan(0.36);
  });

  it("keeps the Arabic article on the line of its English term", () => {
    for (const [name, layout] of Object.entries(mapLayouts)) {
      const lines = layout(tracks, real("ar"), "rtl").stations.flatMap((s) => s.label.titleLines);
      expect(lines.filter((line) => line.endsWith("ـ")), name).toEqual([]);
    }
  });

  it("puts all labels of a line on one side where there is room", () => {
    for (const locale of ["ar", "en"] as const) {
      const { stations: placed } = mapLayouts.widest(tracks, real(locale), locale === "ar" ? "rtl" : "ltr");
      const sides = (track: string) => new Set(placed.filter((s) => s.track === track).map((s) => Math.sign(s.label.subY - s.y)));
      expect([...sides("javascript"), ...sides("react")]).toEqual([-1, 1]);
    }
  });

  it("keeps the line badge clear of the first station", () => {
    for (const dir of ["rtl", "ltr"] as const) {
      const layout = mapLayouts.wide(tracks, six.ar, dir);
      const badge = layout.badges[0];
      const first = layout.stations[0];
      const gap = Math.abs(badge.x - first.x) - badge.width / 2 - 27;
      expect(gap).toBeGreaterThanOrEqual(24);
    }
  });

  it("runs left to right in English and right to left in Arabic", () => {
    const ar = mapLayouts.wide(tracks, six.ar, "rtl").stations;
    const en = mapLayouts.wide(tracks, six.en, "ltr").stations;
    expect(ar[0].x).toBeGreaterThan(ar[1].x);
    expect(en[0].x).toBeLessThan(en[1].x);
  });
});
