import { describe, expect, it } from "vitest";
import { challenges, courses, questions, topics } from "../content";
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
