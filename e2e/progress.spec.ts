import { expect, test } from "@playwright/test";

// Saved progress in a real browser: it survives a reload and shows on the map.

test("marking a question survives a reload and fills its station on the map", async ({ page }) => {
  await page.goto("/ar/questions/js-closures-loop");
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  await page.getByRole("button", { name: "أظهر الإجابة" }).click();
  await page.getByRole("button", { name: "كنت أعرفها" }).click();
  await expect(page.getByRole("button", { name: "كنت أعرفها" })).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await page.getByRole("button", { name: "أظهر الإجابة" }).click();
  await expect(page.getByRole("button", { name: "كنت أعرفها" })).toHaveAttribute("aria-pressed", "true");

  await page.goto("/ar");
  const station = page.getByRole("link", { name: /النطاق و Closures: أنهيت 1 من 2/ }).first();
  await expect(station).toBeAttached();
});

test("broken saved data does not break the page", async ({ page }) => {
  await page.goto("/ar");
  await page.evaluate(() => localStorage.setItem("codemap.progress.v1", "{broken"));
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: /الأنواع والمقارنة: أنهيت 0 من 2/ }).first()).toBeAttached();
});
