import { expect, test, type Page } from "@playwright/test";
import en from "../src/interview/i18n/messages/en";

// The search filters, which the address follows, and the dropdown they share with the mock setup.

const topic = (page: Page) => page.getByRole("combobox", { name: en.search.topic });
const level = (page: Page) => page.getByRole("combobox", { name: en.search.level });
const option = (page: Page, name: string) => page.getByRole("option", { name, exact: true });

test("two filters changed one right after the other are both kept, and so is text still being typed", async ({ page }) => {
  await page.goto("/en/search");
  await expect(topic(page)).toHaveText(en.search.allTopics);
  // All in one go, before the address had time to follow.
  await page.evaluate(() => {
    const [topicButton, levelButton] = document.querySelectorAll<HTMLElement>("[role=combobox]");
    const choose = (button: HTMLElement, index: number) => {
      button.click();
      button.parentElement!.querySelectorAll<HTMLElement>("[role=option]")[index].click();
    };
    const box = document.querySelector<HTMLInputElement>("input[type=search]")!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(box, "e");
    box.dispatchEvent(new Event("input", { bubbles: true }));
    choose(topicButton, 2);
    choose(levelButton, 1);
    document.querySelector<HTMLInputElement>("input[type=checkbox]")!.click();
  });
  await expect(page).toHaveURL(/\/en\/search\?q=e&topic=closures&level=junior&missed=1$/);
  await expect(page.getByRole("searchbox")).toHaveValue("e");
  await expect(level(page)).toHaveText(en.common.level.junior);
  await expect(page.getByRole("checkbox")).toBeChecked();
});

test("going back and links to the search show the right filters", async ({ page }) => {
  await page.goto("/en/search?level=mid");
  await page.getByRole("searchbox").pressSequentially("debounce", { delay: 20 });
  await expect(page).toHaveURL(/q=debounce&level=mid/);
  await page.locator('main a[href*="/challenges/"]').first().click();
  await expect(page).toHaveURL(/\/challenges\//);
  await page.goBack();
  await expect(page.getByRole("searchbox")).toHaveValue("debounce");
  await expect(level(page)).toHaveText(en.common.level.mid);
  await page.getByRole("link", { name: en.nav.search, exact: true }).first().click();
  await expect(page).toHaveURL(/\/en\/search$/);
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(level(page)).toHaveText(en.search.allLevels);
  await page.goBack();
  await expect(page.getByRole("searchbox")).toHaveValue("debounce");
});

test("the dropdown works with the keyboard alone", async ({ page }) => {
  await page.goto("/en/search");
  const box = topic(page);
  await box.focus();
  await page.keyboard.press("ArrowDown");
  await expect(box).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("group", { name: "JavaScript" }).getByRole("option")).toHaveCount(7);
  await expect(page.getByRole("group", { name: "React" }).getByRole("option")).toHaveCount(5);
  const active = () => page.evaluate(() => document.getElementById(document.activeElement!.getAttribute("aria-activedescendant")!)?.textContent);
  expect(await active()).toBe(en.search.allTopics);
  await page.keyboard.press("End");
  expect(await active()).toContain("Context");
  await page.keyboard.press("Escape");
  await expect(box).toHaveAttribute("aria-expanded", "false");
  await expect(box).toHaveText(en.search.allTopics);
  await page.keyboard.type("scope");
  await page.keyboard.press("Enter");
  await expect(box).toHaveText(/^Scope/);
  await page.keyboard.press("Enter");
  await expect(option(page, (await box.textContent())!)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  await expect(level(page)).toBeFocused();
  await expect(box).not.toHaveText(/^Scope/);
  await expect(page.getByRole("listbox")).toBeHidden();
});

test("the open list stays inside a short window, moves nothing and closes with a press beside it", async ({ page }) => {
  for (const path of ["/ar/search", "/ar/mock"]) {
    await page.setViewportSize({ width: 1000, height: 460 });
    await page.goto(path);
    const box = page.getByRole("combobox").first();
    await box.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => [document.documentElement.scrollHeight, scrollY]);
    await box.click();
    const list = (await page.getByRole("listbox").boundingBox())!;
    expect(list.y).toBeGreaterThanOrEqual(0);
    expect(list.y + list.height).toBeLessThanOrEqual(460);
    await page.keyboard.press("End");
    await expect(page.getByRole("option").last()).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => [document.documentElement.scrollHeight, scrollY])).toEqual(before);
    await page.getByRole("heading", { level: 1 }).click({ force: true });
    await expect(page.getByRole("listbox")).toBeHidden();
  }
});

test.describe("on a phone", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test("the picker of the phone is kept", async ({ page }) => {
    await page.goto("/ar/search");
    await expect(page.locator("select")).toHaveCount(2);
    await page.locator("select").first().selectOption("closures");
    await expect(page).toHaveURL(/topic=closures/);
    await expect(page.locator("optgroup")).toHaveCount(2);
  });
});
