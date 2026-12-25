import { describe, expect, it } from "vitest";
import { matches, normalize, search } from "./search";
import { challenges, questions } from "../content";
import { emptyData } from "../storage/schema";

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
    const items = [...questions, ...challenges];
    const closures = items.filter((i) => i.topic === "closures").map((i) => i.id);
    expect(closures).toContain("js-closures-loop");
    expect(closures).toContain("js-once");
    expect([...run({ topic: "closures" })].sort()).toEqual([...closures].sort());
    const mid = run({ level: "mid" });
    expect(mid.length).toBe(items.filter((i) => i.level === "mid").length);
    expect(mid.every((id) => items.find((i) => i.id === id)?.level === "mid")).toBe(true);
    expect(run({ missed: true })).toEqual(["js-event-loop-order"]);
  });
});
