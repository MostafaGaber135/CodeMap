import { expect, test, type APIRequestContext } from "@playwright/test";
import { publicPaths } from "../src/interview/i18n/metadata";
import { messages } from "../src/interview/i18n/messages";
import { routing } from "../src/interview/i18n/routing";

// How visitors arrive (the language of "/", old addresses, links from search engines), and that
// what the privacy page says is true.

for (const [browserLanguage, expected] of [["ar-EG", "ar"], ["en-GB", "en"], ["fr-FR", "ar"]]) {
  test.describe(() => {
    test.use({ locale: browserLanguage });

    test(`"/" opens in ${expected} for a browser in ${browserLanguage}`, async ({ page }) => {
      await page.goto("/");
      await expect(page).toHaveURL(new RegExp(`/${expected}$`));
      await expect(page.locator("html")).toHaveAttribute("lang", expected);
    });
  });
}

test('"/" opens in the language chosen on the site before', async ({ page, context }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await page.getByRole("link", { name: messages.en.locale.switchLabel }).click();
  await expect(page).toHaveURL(/\/ar$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/ar$/);

  // The privacy page names this one cookie and its year.
  const cookies = await context.cookies();
  expect(cookies.map(({ name, value }) => `${name}=${value}`)).toEqual(["NEXT_LOCALE=ar"]);
  const days = (cookies[0].expires - Date.now() / 1000) / 86_400;
  expect(Math.round(days)).toBe(365);
});

test("old addresses lead to the new pages", async ({ page }) => {
  await page.goto("/track/Frontend");
  await expect(page).toHaveURL(/\/en#map$/);
  await expect(page.locator("#map-title")).toBeInViewport();
  for (const path of ["/help", "/privacy", "/terms"]) {
    await page.goto(path);
    await expect(page).toHaveURL(new RegExp(`/en${path}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
});

test("an address that does not exist answers 404, in the visitor's language or in both", async ({ page }) => {
  expect((await page.goto("/nothing/here"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(messages.en.notFound.title);

  expect((await page.goto("/old-page.html"))?.status()).toBe(404);
  for (const locale of routing.locales) await expect(page.getByRole("link", { name: messages[locale].notFound.action })).toHaveAttribute("href", `/${locale}#map`);
});

/** The HTML of many pages, a few at a time. */
async function readPages(request: APIRequestContext, addresses: string[]): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  const waiting = [...addresses];
  const read = async () => {
    for (let address = waiting.pop(); address; address = waiting.pop()) {
      const response = await request.get(address);
      expect(response.status(), address).toBe(200);
      pages.set(address, await response.text());
    }
  };
  await Promise.all(Array.from({ length: 6 }, read));
  return pages;
}

const PERSONAL_PATHS = ["/search", "/review", "/notes", "/progress"];

test("every page describes itself, and every link on it works", async ({ request }) => {
  const inEveryLanguage = (paths: string[]) => routing.locales.flatMap((locale) => paths.map((path) => `/${locale}${path}`));
  const listed = inEveryLanguage(publicPaths);
  const pages = await readPages(request, [...listed, ...inEveryLanguage(PERSONAL_PATHS)]);
  const problems: string[] = [];
  const titles = new Map<string, string>();
  const images = new Set<string>();
  const first = (html: string, pattern: RegExp) => pattern.exec(html)?.[1] ?? "";

  for (const [address, html] of pages) {
    const report = (problem: string) => problems.push(`${address}: ${problem}`);
    const title = first(html, /<title>([^<]+)<\/title>/);
    if (!title) report("no title");
    if (titles.has(title)) report(`same title as ${titles.get(title)}`);
    titles.set(title, address);
    if (first(html, /<meta name="description" content="([^"]+)"/).length < 50) report("no real description");
    if (!first(html, /<link rel="canonical" href="([^"]+)"/).endsWith(address)) report("wrong canonical address");
    for (const language of [...routing.locales, "x-default"]) if (!html.includes(`hrefLang="${language}"`)) report(`no hreflang for ${language}`);
    if (html.includes('content="noindex"') === listed.includes(address)) report("wrong answer to whether search engines may list it");
    images.add(new URL(first(html, /<meta property="og:image" content="([^"]+)"/)).pathname);
    if (html.includes("@codemap.com")) report("has an old e-mail address");

    for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g)) {
      const [target, hash] = href.split("#");
      const linked = pages.get(target.split("?")[0]);
      if (!linked) report(`links to ${href}, which is not a page`);
      else if (hash && !linked.includes(`id="${hash}"`)) report(`links to ${href}, but that page has no such part`);
    }
  }
  expect(problems).toEqual([]);

  expect([...images].sort()).toEqual(["/link-preview-ar.png", "/link-preview-en.png"]);
  for (const file of [...images, "/favicon.ico", "/robots.txt", "/sitemap.xml", "/google72a7a4c2fd9e6af1.html"]) expect((await request.get(file)).status(), file).toBe(200);
});

test("nothing a learner writes or does leaves the browser", async ({ page, context }) => {
  const requests: string[] = [];
  const bodies: (string | null)[] = [];
  context.on("request", (request) => {
    if (!request.url().startsWith("http")) return;
    requests.push(`${request.method()} ${decodeURIComponent(request.url())}`);
    bodies.push(request.postData());
  });
  const press = (name: string) => page.getByRole("button", { name, exact: true }).filter({ visible: true }).first().click();
  const m = messages.en;

  await page.goto("/en/questions/js-equality");
  await press(m.question.showAnswer);
  await press(m.question.didNotKnow);
  await page.locator("textarea:visible").fill("private-note");
  await expect(page.getByText(m.notes.saved, { exact: true }).filter({ visible: true })).toBeVisible();
  await page.goto("/en/challenges/js-once");
  await page.locator(".cm-content").click();
  await page.keyboard.insertText("// private-code\n");
  await press(m.challenge.run);
  await expect(page.locator("#results-title")).toBeFocused();
  await page.goto("/en/progress");
  const download = page.waitForEvent("download");
  await press(m.progress.export);
  await download;

  const saved = await page.evaluate(() => localStorage.getItem("codemap.data") ?? "");
  expect(saved).toContain("private-note");
  expect(saved).toContain("private-code");
  expect(requests.filter((line) => !line.startsWith("GET http://localhost:3100/"))).toEqual([]);
  expect(requests.filter((line) => line.includes("private-"))).toEqual([]);
  expect(bodies.filter(Boolean)).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});
