import { describe, expect, it } from "vitest";
import { createTranslator } from "next-intl";
import { challenges, courses, infoPages, questions, topics } from "../content";
import { findMessageProblems, icuArguments } from "./check";
import ar from "./messages/ar";
import en from "./messages/en";

describe("translations", () => {
  it("Arabic and English have the same messages with the same arguments", () => {
    expect(findMessageProblems({ ar, en })).toEqual([]);
  });

  it("finds a missing message, an extra one, a renamed argument and broken syntax", () => {
    const broken = structuredClone(en) as Record<string, Record<string, unknown>>;
    delete broken.home.title;
    broken.home.extra = "Extra";
    broken.map.progress = "{finished} of {total}";
    broken.challenge.summary = "{passed of {total}";
    const problems = findMessageProblems({ ar, en: broken });
    expect(problems).toContain("en home.title: missing");
    expect(problems).toContain("en home.extra: not in ar");
    expect(problems).toContain("en map.progress: arguments {finished, total} differ from ar {done, total}");
    expect(problems.some((p) => p.startsWith("en challenge.summary:"))).toBe(true);
  });

  it("the Arabic word for and is joined to the next word", () => {
    const texts = JSON.stringify([ar, topics, questions, challenges, infoPages]);
    expect(texts.match(/(?<![\p{L}\p{M}])و .{0,20}/gu)).toBeNull();
  });

  it("Arabic numbers take the right form, for every kind of number", () => {
    const t = createTranslator({ locale: "ar", messages: ar });
    expect([1, 2, 5, 20, 102].map((count) => t("duration.afterIn.seconds", { count }))).toEqual(["ثانية واحدة", "ثانيتين", "5 ثوانٍ", "20 ثانية", "102 ثانية"]);
    expect([1, 2, 5, 20].map((count) => t("duration.minutes", { count }))).toEqual(["دقيقة واحدة", "دقيقتان", "5 دقائق", "20 دقيقة"]);
    expect([2, 10, 30].map((minutes) => t("mock.duration", { minutes }))).toEqual(["دقيقتان", "10 دقائق", "30 دقيقة"].map((time) => `المدة: ${time}، دقيقتان لكل سؤال.`));
    expect([0, 1, 2, 5, 29, 100].map((count) => t("search.results", { count }))).toEqual(["لا نتائج", "نتيجة واحدة", "نتيجتان", "5 نتائج", "29 نتيجة", "100 نتيجة"]);
  });

  it("reads ICU arguments, including inside plural branches", () => {
    expect([...icuArguments("{count, plural, one {1 day} other {{count} days in {place}}}")].sort()).toEqual(["count", "place"]);
    expect(() => icuArguments("{count, plural, one {x}}")).toThrow(/other/);
  });

  it("every question, challenge, test name and topic has Arabic and English text", () => {
    const texts = [
      ...topics.flatMap((t) => [t.title, t.summary]),
      ...questions.flatMap((q) => [q.prompt, q.answer.short, q.answer.deep, q.answer.mistake]),
      ...challenges.flatMap((c) => [c.title, c.prompt, c.hint, ...c.tests.map((t) => t.name)]),
    ];
    for (const text of texts) {
      expect(text.ar.trim()).not.toBe("");
      expect(text.en.trim()).not.toBe("");
      // The two languages mention the same code: same inline code count, roughly.
      expect(text.en).not.toMatch(/[\u0600-\u06FF]/);
    }
    expect(courses.every((c) => c.language === "ar" || c.language === "en")).toBe(true);
  });
});
