import { expect, test } from "@playwright/test";
import { routing } from "../src/interview/i18n/routing";
import { auditSizes, describe, resize } from "./responsive/check";
import { expectInView, openAndroidKeyboard } from "./responsive/phone";
import { SAMPLE } from "./responsive/sizes";
import { button, STATES, typeCode } from "./responsive/states";
import { openState, PHONE } from "./responsive/visit";

// A small part of the responsive tests for every run: the pages with the most on them, at one
// size of each kind. The whole matrix, in three browsers, is `npm run test:responsive`.

test.use(PHONE);

const state = (name: string) => STATES.find((s) => s.name === name)!;

for (const locale of routing.locales) {
  for (const name of ["home, reviews due and an unfinished interview", "answer open", "challenge, hint and failing results", "note sheet, long note saved", "mock question", "search, everything"]) {
    test(`${locale}: ${name}`, async ({ page }) => {
      const { maxWidth = Infinity } = state(name);
      await openState(page, locale, state(name));
      const findings = await auditSizes(page, SAMPLE.filter(({ width }) => width <= maxWidth), locale === "ar" ? "light" : "dark");
      expect(describe(findings)).toBe("");
    });
  }
}

test("code can be typed and run with the phone keyboard open, and is kept when the phone is turned", async ({ page }) => {
  const { m } = await openState(page, "ar", { name: "challenge", path: () => "/challenges/js-once" });
  const run = button(page, m.challenge.run);
  await page.locator(".cm-line").first().tap();
  const free = await openAndroidKeyboard(page, 390);
  await expectInView(page, run, "when the keyboard has opened", free);
  await typeCode(page, `function once(fn) {\n${"  // one more line\n".repeat(40)}  return fn;\n}`);
  await page.keyboard.type("// mine");
  await expectInView(page, run, "while typing", free);
  await run.tap();
  await expect(page.locator("#results-title")).toBeFocused();

  await resize(page, { width: 844, height: 390 });
  await expect(page.locator("#results-title")).toBeVisible();
  await page.locator(".cm-content").focus();
  await expect(page.locator(".cm-content")).toContainText("// mine");
});
