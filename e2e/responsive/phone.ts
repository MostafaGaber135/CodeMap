import { expect, type Locator, type Page } from "@playwright/test";
import type { Insets } from "./audit";
import { resize } from "./check";

/** The part of the window that a keyboard leaves free. */
export interface FreeArea {
  top: number;
  bottom: number;
}

/** Visible, not covered, and inside the window or the part of it the keyboard leaves free. */
export async function canPress(target: Locator, area?: FreeArea): Promise<boolean> {
  return target.evaluate((element, area) => {
    const rect = element.getBoundingClientRect();
    const { top, bottom } = area ?? { top: 0, bottom: window.innerHeight };
    if (rect.width === 0 || rect.top < top - 1 || rect.bottom > bottom + 1 || rect.left < -1 || rect.right > window.innerWidth + 1) return false;
    const hit = document.elementFromPoint((rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2);
    return !!hit && (element.contains(hit) || hit.contains(element));
  }, area);
}

/** Whether the editor's cursor is inside the window, or the part the keyboard leaves free, and nothing covers it. */
export async function cursorIsVisible(page: Page, area?: FreeArea): Promise<boolean> {
  return page.locator(".cm-cursor-primary").evaluate((cursor, area) => {
    const rect = cursor.getBoundingClientRect();
    const { top, bottom } = area ?? { top: 0, bottom: window.innerHeight };
    if (rect.top < top - 1 || rect.bottom > bottom + 1) return false;
    // The cursor cannot be hit itself. What lies there is its line, or what covers it.
    return !!document.elementFromPoint(rect.left, (rect.top + rect.bottom) / 2)?.closest(".cm-editor");
  }, area);
}

/** The editor's cursor and the Run button can be seen, also after the page has stopped scrolling. */
export async function expectInView(page: Page, run: Locator, when: string, area: FreeArea) {
  await untilStill(page);
  expect(await cursorIsVisible(page, area), `the cursor ${when}`).toBe(true);
  expect(await canPress(run, area), `the Run button ${when}`).toBe(true);
}

/** Android makes the page shorter while its keyboard is open (interactiveWidget in the layout). */
export async function openAndroidKeyboard(page: Page, height: number): Promise<FreeArea> {
  const { width, height: full } = page.viewportSize()!;
  await resize(page, { width, height: full - height });
  return { top: 0, bottom: full - height };
}

/**
 * An iPhone draws the keyboard over the page and only tells `visualViewport`. No desktop browser
 * does that, so this stands in for it. Call before the page opens.
 */
export async function prepareIPhoneKeyboard(page: Page) {
  await page.addInitScript(() => {
    const real = window.visualViewport!;
    const state = { covered: 0, panned: 0 };
    const fake = new EventTarget();
    Object.defineProperties(fake, {
      width: { get: () => real.width },
      height: { get: () => window.innerHeight - state.covered },
      offsetTop: { get: () => state.panned },
      offsetLeft: { get: () => 0 },
      pageTop: { get: () => window.scrollY + state.panned },
      pageLeft: { get: () => 0 },
      scale: { get: () => 1 },
    });
    Object.defineProperty(window, "visualViewport", { value: fake, configurable: true });
    Object.assign(window, {
      setIPhoneKeyboard(covered: number, panned: number) {
        state.covered = covered;
        fake.dispatchEvent(new Event("resize"));
        // A real iPhone may say where the visible part is only a moment later, without an event (WebKit bug 237851).
        setTimeout(() => (state.panned = panned), 30);
      },
    });
  });
}

/** `panned` is how far Safari has moved the visible part down the page to show the field. */
export async function setIPhoneKeyboard(page: Page, covered: number, panned = 0): Promise<FreeArea> {
  await page.evaluate(
    ([covered, panned]) => {
      (window as unknown as { setIPhoneKeyboard: (covered: number, panned: number) => void }).setIPhoneKeyboard(covered, panned);
      return new Promise((resolve) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(resolve)), 100));
    },
    [covered, panned] as const
  );
  const height = page.viewportSize()!.height;
  return { top: panned, bottom: height - covered + panned };
}

const isChromium = (page: Page) => page.context().browser()?.browserType().name() === "chromium";

/** A notch and a home bar. Chrome can pretend to have them; elsewhere the page's own variables stand in. */
export async function setSafeArea(page: Page, insets: Insets) {
  if (isChromium(page)) {
    const devtools = await page.context().newCDPSession(page);
    const max = Object.fromEntries(Object.entries(insets).map(([side, value]) => [`${side}Max`, value]));
    await devtools.send("Emulation.setSafeAreaInsetsOverride", { insets: { ...insets, ...max } });
    return;
  }
  await page.evaluate((sides) => {
    for (const [side, value] of Object.entries(sides)) document.documentElement.style.setProperty(`--safe-${side}`, `${value}px`);
  }, insets);
}

/** The reader set the browser's text size to 200%. Only Chrome lets a test do that; elsewhere the page's own base size stands in. */
export async function doubleTextSize(page: Page) {
  if (isChromium(page)) {
    const devtools = await page.context().newCDPSession(page);
    await devtools.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
    return;
  }
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
}

/** A finger moves over the screen from one point by a distance. Only Chrome lets a test do that. */
export async function swipe(page: Page, from: { x: number; y: number }, by: { x: number; y: number }) {
  const devtools = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", step: number) =>
    devtools.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x: from.x + (by.x * step) / STEPS, y: from.y + (by.y * step) / STEPS }],
    });
  const STEPS = 15;
  await touch("touchStart", 0);
  for (let step = 1; step <= STEPS; step++) await touch("touchMove", step);
  await touch("touchEnd", STEPS);
  await untilStill(page);
}

/** The page keeps moving after a finger leaves it, and the editor waits a moment before it shows its cursor. */
export async function untilStill(page: Page) {
  await page.evaluate(async () => {
    const place = () => `${window.scrollX} ${window.scrollY}`;
    // The editor scrolls in the next frame, so a pause alone is not enough on a busy computer.
    const pause = () => new Promise((resolve) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(resolve)), 150));
    let last = "";
    while (last !== place()) {
      last = place();
      await pause();
    }
  });
}
