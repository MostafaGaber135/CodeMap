import { expect, test, type Page } from "@playwright/test";
import { getChallenge } from "../src/interview/content";

// The code runner in a real browser: results, the 2-second stop, and isolation.

const CHALLENGE = "/ar/challenges/js-once";

async function typeCode(page: Page, code: string) {
  const editor = page.locator(".cm-content");
  await editor.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Delete");
  await page.keyboard.insertText(code);
}

async function run(page: Page) {
  await page.getByRole("button", { name: "شغّل الكود" }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto(CHALLENGE);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator(".cm-content")).toBeVisible();
});

test("a correct solution passes every test, and the result is saved", async ({ page }) => {
  await typeCode(
    page,
    `function once(fn) {
let done = false, value;
return function (...args) {
if (!done) { done = true; value = fn.apply(this, args); }
return value;
};
}`
  );
  await run(page);
  await expect(page.getByText("نجح 9 من 9")).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("codemap.data") ?? "{}"));
  expect(saved.challenges["js-once"].passed).toBe(true);
});

test("a wrong solution shows which tests failed and what it returned", async ({ page }) => {
  await typeCode(page, "function once(fn) { return fn; }");
  await run(page);
  await expect(page.getByText(/^نجح [0-8] من 9$/)).toBeVisible();
  await expect(page.getByText("الناتج:").first()).toBeVisible();
});

test("after every test has passed, the next step at the station and the way back to the map are shown", async ({ page }) => {
  const next = page.getByRole("link", { name: "الخطوة التالية" });
  await typeCode(page, "function once(fn) { return fn; }");
  await run(page);
  await expect(page.getByText(/^نجح [0-8] من 9$/)).toBeVisible();
  await expect(next).toHaveCount(0);

  await typeCode(page, getChallenge("js-once")!.solution);
  await run(page);
  await expect(page.getByText("كل الاختبارات نجحت")).toBeVisible();
  await expect(page.getByText("التالي في هذه المحطة · تحدي كود")).toBeVisible();
  await expect(page.locator('main a[href="/ar#map"]')).toBeVisible();
  await next.click();
  await expect(page).toHaveURL(/\/ar\/challenges\/js-memoize$/);
});

test("while the tests run, nothing of the last result is on the screen", async ({ page }) => {
  await typeCode(page, "function once(fn) { return fn; }");
  await run(page);
  const summary = page.getByText(/^نجح [0-8] من 9$/);
  const wrongValue = page.getByText("الناتج:");
  await expect(summary).toBeVisible();
  await expect(wrongValue.first()).toBeVisible();

  await typeCode(page, "function once(fn) { while (true) {} }");
  await run(page);
  await expect(page.getByText("تعمل الاختبارات الآن…")).toBeVisible();
  await expect(summary).toHaveCount(0);
  await expect(wrongValue).toHaveCount(0);
  await expect(page.getByText("أوقفنا الكود بعد ثانيتين")).toBeVisible({ timeout: 5000 });
});

test("an endless loop is stopped after about 2 seconds and the page stays responsive", async ({ page }) => {
  await typeCode(page, "function once(fn) { while (true) {} }");
  const started = Date.now();
  await run(page);
  // While the loop runs, the page must still answer immediately.
  const t0 = Date.now();
  expect(await page.evaluate(() => 1 + 1)).toBe(2);
  expect(Date.now() - t0).toBeLessThan(500);

  await expect(page.getByText("أوقفنا الكود بعد ثانيتين")).toBeVisible({ timeout: 5000 });
  const elapsed = Date.now() - started;
  expect(elapsed).toBeGreaterThan(1800);
  expect(elapsed).toBeLessThan(4500);
  // The sandbox iframe is gone, so its worker is gone too.
  await expect(page.locator("iframe[sandbox]")).toHaveCount(0);
  // And the runner works again right away.
  await typeCode(page, "function once(fn) { return fn; }");
  await run(page);
  await expect(page.getByText(/^نجح [0-8] من 9$/)).toBeVisible();
});

test("learner code has no network and no access to the site's data", async ({ page, context }) => {
  // Chrome reports a request event even for a request the sandbox's CSP blocks. What matters is
  // that no request to example.com ever got a response or reached the network layer.
  const answered: string[] = [];
  const failures = new Set<string>();
  context.on("requestfinished", (r) => {
    if (r.url().includes("example.com")) answered.push(r.url());
  });
  context.on("requestfailed", (r) => {
    if (r.url().includes("example.com")) failures.add(r.failure()?.errorText ?? "unknown");
  });
  const reachedNetwork: string[] = [];
  await context.route((url) => url.hostname === "example.com", (route) => {
    reachedNetwork.push(route.request().url());
    return route.abort();
  });
  await page.evaluate(() => localStorage.setItem("secret", "site-data"));

  // The probe runs inside the sandbox; its findings come back as the first test's "actual" value.
  await typeCode(
    page,
    `function once() {
return function () {
const out = {};
const attempt = (name, fn) => { try { out[name] = fn(); } catch (e) { out[name] = e.name; } };
attempt("xhr", () => { const x = new XMLHttpRequest(); x.open("GET", "https://example.com/x", false); x.send(); return "sent"; });
attempt("importScripts", () => { importScripts("https://example.com/x.js"); return "loaded"; });
attempt("fetch", () => { fetch("https://example.com/f").catch(() => {}); return "called"; });
attempt("indexedDB", () => { indexedDB.open("probe"); return "opened"; });
out.localStorage = typeof localStorage;
out.document = typeof document;
out.parent = typeof parent;
out.origin = self.location.origin;
return out;
};
}`
  );
  await run(page);
  const actual = page.locator("li", { hasText: "ترجع نتيجة أول استدعاء" }).locator("summary code").last();
  await expect(actual).toContainText("origin");
  const text = await actual.innerText();

  expect(text).toContain('xhr: "NetworkError"');
  expect(text).toContain('importScripts: "NetworkError"');
  expect(text).toContain('indexedDB: "SecurityError"');
  expect(text).toContain('localStorage: "undefined"');
  expect(text).toContain('document: "undefined"');
  expect(text).toContain('parent: "undefined"');
  expect(text).toContain('origin: "null"');
  await page.waitForTimeout(500);
  expect([...failures].every((f) => f === "csp")).toBe(true);
  expect(answered).toEqual([]);
  expect(reachedNetwork).toEqual([]);
  // The page's own data is untouched.
  expect(await page.evaluate(() => localStorage.getItem("secret"))).toBe("site-data");
});
