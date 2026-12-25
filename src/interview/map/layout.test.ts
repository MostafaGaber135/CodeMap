import { describe, expect, it } from "vitest";
import { findOverlaps } from "../testing/find-overlaps";
import { narrowLayout } from "./narrow";
import type { MapStationInput, MapTrackInput } from "./types";
import { wideLayout } from "./wide";

const tracks: MapTrackInput[] = [
  { id: "javascript", name: "JavaScript" },
  { id: "react", name: "React", branchesFrom: "closures" },
];

function stations(titles: [string, string][], sub: string): MapStationInput[] {
  return titles.map(([id, title], i) => ({ id, title, track: i < 7 && !id.startsWith("r-") ? "javascript" : "react", subSample: sub }));
}

const today = {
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

/** About twice today's map: what step 3 may grow to. */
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

describe("topic map layout", () => {
  for (const [name, set] of [
    ["6 stations", today],
    ["12 stations", twelve],
  ] as const) {
    for (const locale of ["ar", "en"] as const) {
      const dir = locale === "ar" ? "rtl" : "ltr";
      it(`${name}, ${locale}: nothing overlaps on desktop`, () => {
        expect(findOverlaps(wideLayout(tracks, set[locale], dir))).toEqual([]);
      });
      it(`${name}, ${locale}: nothing overlaps on phones`, () => {
        expect(findOverlaps(narrowLayout(tracks, set[locale], dir))).toEqual([]);
      });
    }
  }

  it("has no large empty band: the desktop map is only as tall as its content", () => {
    const [, , w, h] = wideLayout(tracks, today.ar, "rtl").viewBox;
    expect(h / w).toBeLessThan(0.36);
  });

  it("keeps the line badge clear of the first station", () => {
    for (const dir of ["rtl", "ltr"] as const) {
      const layout = wideLayout(tracks, today.ar, dir);
      const badge = layout.badges[0];
      const first = layout.stations[0];
      const gap = Math.abs(badge.x - first.x) - badge.width / 2 - 27;
      expect(gap).toBeGreaterThanOrEqual(24);
    }
  });

  it("runs left to right in English and right to left in Arabic", () => {
    const ar = wideLayout(tracks, today.ar, "rtl").stations;
    const en = wideLayout(tracks, today.en, "ltr").stations;
    expect(ar[0].x).toBeGreaterThan(ar[1].x);
    expect(en[0].x).toBeLessThan(en[1].x);
  });
});
