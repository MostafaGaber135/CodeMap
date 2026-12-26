import { expect, test, type Page } from "@playwright/test";
import { messages } from "../src/interview/i18n/messages";

// The theme a learner chose wins over the system's one on every page, also on the pages that are
// built in the browser: after a language switch, and on a 404.

const BACKGROUND = { dark: "rgb(17, 22, 20)", light: "rgb(245, 242, 234)" };

for (const [chosen, system] of [["dark", "light"], ["light", "dark"]] as const) {
  test(`${chosen}, chosen on a ${system} system, stays on every page`, async ({ page }) => {
    const { theme, locale } = messages.en;
    const expectChosen = async (page: Page) => {
      await expect(page.locator("body")).toHaveCSS("background-color", BACKGROUND[chosen]);
      // What the browser draws itself, such as scrollbars and form fields.
      await expect(page.locator("html")).toHaveCSS("color-scheme", chosen);
    };
    await page.emulateMedia({ colorScheme: system });
    await page.goto("/en/progress");
    await page.getByRole("button", { name: chosen === "dark" ? theme.toDark : theme.toLight }).click();
    await expectChosen(page);

    await page.getByRole("link", { name: locale.switchLabel }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expectChosen(page);
    await page.goBack();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expectChosen(page);

    for (const missing of ["/ar/no/such/page", "/en/questions/nothing-here", "/old-page.html"]) {
      await page.goto(missing);
      await expect(page.getByText("404", { exact: true })).toBeVisible();
      await expectChosen(page);
    }
  });
}
