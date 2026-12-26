import { expect, test } from "@playwright/test";
import { routing } from "../../src/interview/i18n/routing";
import { auditSizes, describe } from "./check";
import { DEVICES, SWEEP } from "./sizes";
import { STATES } from "./states";
import { openState, PHONE, settle } from "./visit";

// Every page in every state, in both languages, at every size.

test.use(PHONE);

test("404 for an address without a language", async ({ page }) => {
  await page.goto("/no-such-file.html");
  await settle(page);
  expect(describe(await auditSizes(page, [...DEVICES, ...SWEEP], "light"))).toBe("");
});

for (const locale of routing.locales) {
  for (const state of STATES.filter((s) => !s.only || s.only === locale)) {
    test(`${locale}: ${state.name}`, async ({ page }) => {
      await openState(page, locale, state);
      const sizes = [...DEVICES, ...SWEEP].filter(({ width }) => width <= (state.maxWidth ?? Infinity));
      const findings = await auditSizes(page, sizes, locale === "ar" ? "light" : "dark");
      expect(describe(findings)).toBe("");
    });
  }
}
