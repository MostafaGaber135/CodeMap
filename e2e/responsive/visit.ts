import { expect, type Page } from "@playwright/test";
import type { AppLocale } from "../../src/interview/i18n/routing";
import { messages } from "../../src/interview/i18n/messages";
import { DATA_KEY } from "../../src/interview/storage/schema";
import { longestContent, NOW } from "./saved-data";
import type { State, Visit } from "./states";

/** What every responsive test starts from: a phone, and nothing that moves while it is measured. */
export const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, contextOptions: { reducedMotion: "reduce" as const } };

/** Loaded, fonts ready, and nothing changing for a moment. */
export async function settle(page: Page) {
  await page.waitForLoadState("load");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) => {
      const finish = () => {
        observer.disconnect();
        resolve();
      };
      let quiet = setTimeout(finish, 100);
      const observer = new MutationObserver(() => {
        clearTimeout(quiet);
        quiet = setTimeout(finish, 100);
      });
      observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
      setTimeout(finish, 3000);
    });
  });
}

/** Opens a page in a state, the way a learner on a phone reaches it. */
export async function openState(page: Page, locale: AppLocale, state: State): Promise<Visit> {
  const visit: Visit = { page, locale, m: messages[locale] };
  const longest = longestContent(locale);
  await page.clock.setFixedTime(NOW);
  if (state.storageBlocked) {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException("blocked", "QuotaExceededError");
      };
    });
  } else {
    await page.addInitScript(
      ([key, saved]) => {
        // Only before the first page: later pages keep what the learner did.
        if (sessionStorage.getItem("seeded")) return;
        sessionStorage.setItem("seeded", "yes");
        localStorage.clear();
        if (saved) localStorage.setItem(key, saved);
      },
      [DATA_KEY, state.saved ? JSON.stringify(state.saved(longest)) : null] as const
    );
  }
  await page.goto(`/${locale}${state.path(longest)}`);
  // The theme button gets its icon when the page starts to react. In Safari that is after it looks finished.
  await expect(page.getByRole("button", { name: visit.m.theme.toDark }).locator("svg")).toHaveCSS("opacity", "1");
  await settle(page);
  await state.steps?.(visit);
  if (state.shows) await expect(page.getByText(state.shows(visit.m)).filter({ visible: true }).first()).toBeVisible();
  await settle(page);
  return visit;
}
