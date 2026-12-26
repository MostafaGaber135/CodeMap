import { describe, expect, it } from "vitest";
import { challenges, infoPageIds, questions, topics } from "../content";
import robots from "../../app/robots";
import sitemap from "../../app/sitemap";
import { excerpt, pageMetadata, publicPaths, SITE_URL } from "./metadata";

const text = { title: "Title", description: "Description" };

describe("what search engines are told", () => {
  it("the sitemap lists every public page once in each language, with its other languages", () => {
    const pages = sitemap();
    expect(publicPaths).toHaveLength(1 + topics.length + questions.length + challenges.length + 1 + infoPageIds.length);
    expect(new Set(pages.map((page) => page.url)).size).toBe(publicPaths.length * 2);
    const english = pages.find((page) => page.url === `${SITE_URL.origin}/en/questions/js-equality`);
    expect(english?.alternates?.languages).toEqual({
      ar: `${SITE_URL.origin}/ar/questions/js-equality`,
      en: `${SITE_URL.origin}/en/questions/js-equality`,
      "x-default": `${SITE_URL.origin}/ar/questions/js-equality`,
    });
    expect(robots().sitemap).toBe(`${SITE_URL.origin}/sitemap.xml`);
  });

  it("personal pages are not in the sitemap and ask not to be listed", () => {
    for (const path of ["/search", "/review", "/notes", "/progress"]) {
      expect(publicPaths).not.toContain(path);
      expect(pageMetadata("ar", path, text).robots).toEqual({ index: false });
    }
    expect(pageMetadata("ar", "/mock", text).robots).toBeUndefined();
  });

  it("each language is its own canonical page", () => {
    expect(pageMetadata("en", "/help", text).alternates).toEqual({
      canonical: "/en/help",
      languages: { ar: "/ar/help", en: "/en/help", "x-default": "/ar/help" },
    });
  });
});

describe("excerpt", () => {
  it("keeps a short text, and joins its paragraphs", () => {
    expect(excerpt("One line.\n\nAnother.")).toBe("One line. Another.");
  });

  it("ends a long text after a whole sentence", () => {
    expect(excerpt("First sentence here. Second one? The third is far too long to fit.", 40)).toBe("First sentence here. Second one?");
    expect(excerpt("ماذا يحدث هنا بالضبط؟ بقية النص أطول من المساحة المتاحة له.", 30)).toBe("ماذا يحدث هنا بالضبط؟");
  });

  it("cuts one long sentence between words", () => {
    expect(excerpt("a sentence with no end in sight at all", 20)).toBe("a sentence with no…");
  });
});
