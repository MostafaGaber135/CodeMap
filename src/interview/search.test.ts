import { describe, expect, it } from "vitest";
import { matches, normalize, search } from "./search";
import { emptyData } from "./storage/schema";

describe("search", () => {
  it("normalises Arabic spelling variants and diacritics", () => {
    expect(normalize("الإغلاقُ")).toBe(normalize("الاغلاق"));
    expect(normalize("مقارنة")).toBe(normalize("مقارنه"));
    expect(normalize("مستوى")).toBe(normalize("مستوي"));
    expect(matches("Closures و النطاق", "closures")).toBe(true);
    expect(matches("anything", "   ")).toBe(true);
  });

  it("finds questions and challenges in either language and in code", () => {
    const data = emptyData();
    const ids = (q: string, locale: "ar" | "en" = "ar") => search({ query: q, topic: null, level: null, missed: false }, data, locale).map((h) => h.id);
    expect(ids("setTimeout")).toContain("js-closures-loop");
    expect(ids("deepEqual")).toContain("js-deep-equal");
    expect(ids("المقارنه")).toContain("js-equality"); // ه for ة
    expect(ids("closure", "ar")).toContain("js-closures-loop");
    expect(ids("الحلقة", "en")).toContain("js-closures-loop");
    expect(ids("zzzz")).toEqual([]);
  });

  it("filters by topic, level and 'did not know'", () => {
    const data = emptyData();
    data.questions["js-event-loop-order"] = { status: "unknown", updatedAt: "2026-12-25T10:00:00.000Z", review: { step: 0, dueOn: "2026-12-26" } };
    data.questions["js-equality"] = { status: "known", updatedAt: "2026-12-25T10:00:00.000Z" };
    const run = (f: Partial<Parameters<typeof search>[0]>) => search({ query: "", topic: null, level: null, missed: false, ...f }, data, "en").map((h) => h.id);
    expect(run({ topic: "closures" })).toEqual(["js-closures-loop", "js-once"]);
    expect(run({ level: "mid" }).every((id) => ["js-this-call-site", "js-event-loop-order", "react-effect-cleanup", "js-deep-equal"].includes(id))).toBe(true);
    expect(run({ missed: true })).toEqual(["js-event-loop-order"]);
  });
});
