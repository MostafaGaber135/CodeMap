import { expect, test, type Page } from "@playwright/test";
import { auditPage, NO_INSETS } from "./audit";
import { resize } from "./check";
import { canPress, cursorIsVisible, doubleTextSize, openAndroidKeyboard, prepareIPhoneKeyboard, setIPhoneKeyboard, setSafeArea, swipe } from "./phone";
import { button, STATES, typeCode, type State } from "./states";
import { openState, PHONE } from "./visit";

// What a person does with a phone or tablet in the hand: type, turn it, swipe, close things.

test.use(PHONE);

const WIDE_LINE = "  // This line of code is much wider than any phone, so the editor has to scroll sideways.";
const LONG_CODE = `function once(fn) {\n${`${WIDE_LINE}\n`.repeat(40)}  return fn;\n}`;

const challenge: State = { name: "challenge", path: () => "/challenges/js-once" };
const question: State = { name: "question", path: () => "/questions/js-equality" };
const state = (name: string) => STATES.find((s) => s.name === name)!;

const results = (page: Page) => page.locator("#results-title");
const visibleNote = (page: Page) => page.locator("textarea:visible");

test.describe("typing with the phone keyboard open", () => {
  for (const [name, width, height, keyboard] of [
    ["phone", 390, 844, 390],
    ["small phone", 320, 568, 280],
    ["phone on its side", 667, 375, 200],
  ] as const) {
    test(`Android, ${name}: the cursor and the Run button stay in view, and Run shows the results`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const { m } = await openState(page, "ar", challenge);
      await typeCode(page, LONG_CODE);
      await openAndroidKeyboard(page, keyboard);
      await expect.poll(() => cursorIsVisible(page), "when the keyboard has opened").toBe(true);
      await page.keyboard.type("x");
      await expect.poll(() => cursorIsVisible(page), "while typing").toBe(true);
      expect(await canPress(button(page, m.challenge.run))).toBe(true);
      await button(page, m.challenge.run).tap();
      await expect(results(page)).toBeFocused();
      await expect.poll(() => canPress(results(page))).toBe(true);
    });

    test(`iPhone, ${name}: the cursor and the Run button stay in view`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await prepareIPhoneKeyboard(page);
      const { m } = await openState(page, "ar", challenge);
      await typeCode(page, LONG_CODE);
      const run = button(page, m.challenge.run);
      const free = await setIPhoneKeyboard(page, keyboard);
      await expect.poll(() => cursorIsVisible(page, free), "when the keyboard has opened").toBe(true);
      expect(await canPress(run, free)).toBe(true);
      await page.keyboard.type("x");
      await expect.poll(() => cursorIsVisible(page, free), "while typing").toBe(true);

      // Safari may also show the cursor by moving the visible part down the window, not the page.
      await page.evaluate((by) => window.scrollBy(0, -by), keyboard);
      const moved = await setIPhoneKeyboard(page, keyboard, keyboard);
      await expect.poll(() => canPress(run, moved), "in the lower part of the window").toBe(true);
    });

    test(`${name}: the note sheet shows its text box and can be closed`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await prepareIPhoneKeyboard(page);
      const { m } = await openState(page, "ar", state("note sheet, empty"));
      const close = button(page, m.common.close);
      await visibleNote(page).tap();

      const free = await setIPhoneKeyboard(page, keyboard);
      expect(await canPress(close, free), "iPhone: close").toBe(true);
      expect(await canPress(visibleNote(page), free), "iPhone: text box").toBe(true);
      await setIPhoneKeyboard(page, 0);

      await openAndroidKeyboard(page, keyboard);
      expect(await canPress(close), "Android: close").toBe(true);
      expect(await canPress(visibleNote(page)), "Android: text box").toBe(true);
      await page.keyboard.type("ملاحظة");
      await close.tap();
      await expect(page.locator("dialog")).toBeHidden();
    });
  }
});

test.describe("turning the phone", () => {
  test("keeps the typed code and the results", async ({ page }) => {
    const { m } = await openState(page, "ar", challenge);
    await typeCode(page, "function once(fn) { return fn; } // mine");
    await button(page, m.challenge.run).tap();
    const summary = page.getByText(/^نجح [0-8] من 9$/);
    await expect(summary).toBeVisible();
    for (const size of [{ width: 844, height: 390 }, { width: 1366, height: 1024 }, { width: 390, height: 844 }]) {
      await resize(page, size);
      await expect(page.locator(".cm-content")).toContainText("// mine");
      await expect(summary).toBeVisible();
    }
  });

  test("keeps the note being written, and the page still works after closing it", async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1180 });
    const { m } = await openState(page, "ar", state("note sheet, empty"));
    await visibleNote(page).fill("نصف جم");
    await resize(page, { width: 1180, height: 820 });
    const close = button(page, m.common.close);
    if (await close.isVisible()) {
      await expect(page.locator("dialog textarea")).toHaveValue("نصف جم");
      await close.tap();
    }
    await expect(visibleNote(page)).toHaveValue("نصف جم");
    await button(page, m.question.showAnswer).tap({ timeout: 3000 });
    await expect(page.getByText(m.question.deep)).toBeVisible();
    await resize(page, { width: 820, height: 1180 });
    await expect(page.getByText(m.question.deep)).toBeVisible();
  });

  test("keeps the running interview", async ({ page }) => {
    await openState(page, "ar", state("mock answer, last minute"));
    const place = page.getByText(/^السؤال 7 من 15$/);
    await expect(place).toBeVisible();
    for (const size of [{ width: 844, height: 390 }, { width: 390, height: 844 }]) {
      await resize(page, size);
      await expect(place).toBeVisible();
      await expect(page.getByRole("timer")).toHaveText("00:30");
      await expect(page.getByText("الشرح الأعمق").first()).toBeVisible();
    }
  });
});

test("line numbers stay beside their lines, also after turning the device", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await openState(page, "en", challenge);
  const furthest = () =>
    page.evaluate(() => {
      const tops = (selector: string) => [...document.querySelectorAll(selector)].map((element) => element.getBoundingClientRect()).filter(({ height }) => height > 0).map(({ top }) => top);
      const numbers = tops(".cm-lineNumbers .cm-gutterElement");
      return Math.max(...tops(".cm-line").map((top, i) => Math.abs(top - numbers[i])));
    });
  for (const size of [{ width: 1366, height: 768 }, { width: 768, height: 1366 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    await resize(page, size);
    await page.locator(".cm-editor").scrollIntoViewIfNeeded();
    await expect.poll(furthest, `at ${size.width}x${size.height}`).toBeLessThanOrEqual(1.5);
  }
});

test("the next interview question and the summary show from their start, below the bar with the clock", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  const { m } = await openState(page, "ar", state("mock answer, last minute"));
  const heading = page.getByRole("heading", { level: 1 });
  const roomAbove = () =>
    heading.evaluate((h1) => {
      const bar = document.querySelector("[role=timer]")?.closest("div.sticky");
      return h1.getBoundingClientRect().top - (bar?.getBoundingClientRect().bottom ?? 0);
    });

  await button(page, m.question.didNotKnow).tap();
  await expect(page.getByText(/^السؤال 8 من 15$/)).toBeVisible();
  await expect(heading).toBeFocused();
  await expect.poll(roomAbove).toBeGreaterThan(-1);

  await button(page, m.question.showAnswer).tap();
  await button(page, m.mock.finishNow).tap();
  await expect(heading).toHaveText(m.mock.summaryTitle);
  await expect.poll(roomAbove).toBeGreaterThan(-1);
  await expect(heading).toBeInViewport();
});

test("swiping over the editor scrolls the page down and only the code sideways", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "only Chrome can fake a finger");
  await openState(page, "en", challenge);
  await typeCode(page, LONG_CODE);
  await page.evaluate(() => window.scrollTo(0, 0));
  const scroller = page.locator(".cm-scroller");
  await scroller.evaluate((element) => element.scrollTo(0, 0));

  const onTheCode = { x: 200, y: 700 };
  const pageTop = () => page.evaluate(() => window.scrollY);
  const codeLeft = () => scroller.evaluate((element) => element.scrollLeft);

  await swipe(page, onTheCode, { x: 0, y: -300 });
  expect(await pageTop()).toBeGreaterThan(200);
  expect(await codeLeft()).toBe(0);

  const before = await pageTop();
  await swipe(page, onTheCode, { x: -180, y: 0 });
  expect(await codeLeft()).toBeGreaterThan(100);
  expect(await pageTop()).toBe(before);
});

test("everything can be reached with a finger, without hovering", async ({ page }) => {
  page.on("dialog", (dialog) => dialog.accept());
  const { m } = await openState(page, "ar", { ...question, path: () => "" });
  await button(page, m.nav.menu).tap();
  await page.getByRole("link", { name: m.nav.search }).tap();
  await page.getByRole("searchbox").tap();
  await page.keyboard.type("once");
  await page.locator('main a[href$="/challenges/js-once"]').tap();
  await expect(page.locator(".cm-content")).toBeVisible();
  await button(page, m.challenge.showHint).tap();
  await button(page, m.challenge.showSolution).tap();
  await expect(page.getByText(m.challenge.hideSolution)).toBeVisible();
  await button(page, m.challenge.reset).tap();
  await page.locator("details summary").first().tap();
  await expect(page.locator("details pre").first()).toBeVisible();
  await page.goto("/ar/questions/js-equality");
  await button(page, m.question.showAnswer).tap();
  await button(page, m.question.showEnglish).tap();
  await button(page, m.question.knew).tap();
  await page.getByRole("link", { name: m.question.next }).tap();
  await expect(page).not.toHaveURL(/js-equality/);
});

test.describe("notch and home bar", () => {
  for (const [name, size, insets] of [
    ["upright", { width: 390, height: 844 }, { top: 59, right: 0, bottom: 34, left: 0 }],
    ["on its side", { width: 844, height: 390 }, { top: 0, right: 59, bottom: 21, left: 59 }],
  ] as const) {
    for (const stateName of ["home, reviews due and an unfinished interview", "menu open", "answer open", "note sheet, long note saved", "challenge", "mock question", "progress, long history", "404"]) {
      test(`${name}: ${stateName}`, async ({ page }) => {
        await page.setViewportSize(size);
        await openState(page, "ar", state(stateName));
        await setSafeArea(page, insets);
        await resize(page, size);
        expect(await page.evaluate(auditPage, insets)).toEqual([]);
      });
    }
  }
});

test.describe("text size at 200%", () => {
  for (const name of ["home, reviews due and an unfinished interview", "menu open", "answer open", "note sheet, long note saved", "challenge, hint and failing results", "mock question", "search, everything", "progress, long history", "notes, long notes"]) {
    test(name, async ({ page }) => {
      await openState(page, "en", state(name));
      await doubleTextSize(page);
      for (const size of [{ width: 390, height: 844 }, { width: 820, height: 1180 }, { width: 1280, height: 720 }]) {
        await resize(page, size);
        expect(await page.evaluate(auditPage, NO_INSETS), `at ${size.width}x${size.height}`).toEqual([]);
      }
    });
  }
});
