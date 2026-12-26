import { expect, test, type Page } from "@playwright/test";
import { messages } from "../src/interview/i18n/messages";

// Saved data in a real browser: progress, review dates, notes, mock resume, language switch.
// Everything lives in one localStorage document: codemap.data.

async function freshStart(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

test("marking a question survives a reload and fills its station on the map", async ({ page }) => {
  await freshStart(page, "/ar/questions/js-closures-loop");

  await page.getByRole("button", { name: "أظهر الإجابة" }).click();
  await page.getByRole("button", { name: "كنت أعرفها" }).click();
  await expect(page.getByRole("button", { name: "كنت أعرفها" })).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await page.getByRole("button", { name: "أظهر الإجابة" }).click();
  await expect(page.getByRole("button", { name: "كنت أعرفها" })).toHaveAttribute("aria-pressed", "true");

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("codemap.data") ?? "{}"));
  expect(saved.version).toBe(2);

  await page.goto("/ar");
  await expect(page.getByRole("link", { name: /النطاق و Closures: أنهيت 1 من 8/ }).first()).toBeAttached();
});

test("broken or old saved data does not break the page", async ({ page }) => {
  await page.goto("/ar");
  await page.evaluate(() => localStorage.setItem("codemap.data", "{broken"));
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: /الأنواع والمقارنة: أنهيت 0 من 8/ }).first()).toBeAttached();

  // Version 1 progress is carried over.
  await page.evaluate(() => {
    localStorage.removeItem("codemap.data");
    localStorage.setItem(
      "codemap.progress.v1",
      JSON.stringify({ version: 1, questions: { "js-equality": { status: "known", updatedAt: new Date().toISOString() } }, challenges: {} }),
    );
  });
  await page.reload();
  await expect(page.getByRole("link", { name: /الأنواع والمقارنة: أنهيت 1 من 8/ }).first()).toBeAttached();
});

test("a missed question comes back in review the next day", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 25, 10, 0));
  await freshStart(page, "/ar/questions/js-equality");
  await page.getByRole("button", { name: "أظهر الإجابة" }).click();
  await page.getByRole("button", { name: "لم أكن أعرفها" }).click();

  await page.goto("/ar/review");
  await expect(page.getByText("لا شيء للمراجعة اليوم")).toBeVisible();

  await page.clock.setFixedTime(new Date(2026, 11, 26, 9, 0));
  await page.goto("/ar/review");
  await expect(page.getByText(/السؤال 1 من 1/)).toBeVisible();
  await page.goto("/ar");
  await expect(page.getByText("سؤال واحد ينتظرك اليوم.")).toBeVisible();
});

test("a note saves by itself, survives a reload, and can be cleared with undo", async ({ page }) => {
  await freshStart(page, "/ar/questions/js-this-call-site");
  const note = page.locator("textarea:visible");
  await note.fill("let في منطقة TDZ حتى سطر تعريفها");
  await expect(page.getByText("حُفظت").filter({ visible: true })).toBeVisible();

  await page.reload();
  await expect(page.locator("textarea:visible")).toHaveValue("let في منطقة TDZ حتى سطر تعريفها");

  await page.getByRole("button", { name: "امسح الملاحظة" }).filter({ visible: true }).click();
  await expect(page.locator("textarea:visible")).toHaveValue("");
  await page.getByRole("button", { name: "تراجع" }).filter({ visible: true }).click();
  await expect(page.locator("textarea:visible")).toHaveValue("let في منطقة TDZ حتى سطر تعريفها");

  await page.goto("/ar/notes");
  await page.getByRole("searchbox", { name: "ابحث في ملاحظاتك" }).fill("TDZ");
  await page.getByRole("link", { name: /TDZ/ }).first().click();
  await expect(page).toHaveURL(/\/ar\/questions\/js-this-call-site/);
});

test("a mock interview is kept when you leave and come back", async ({ page }) => {
  await freshStart(page, "/ar/mock");
  await page.getByRole("button", { name: /ابدأ (المقابلة|بالأسئلة المتاحة)/ }).click();
  await expect(page.getByText(/^السؤال 1 من \d+$/)).toBeVisible();
  await page.getByRole("button", { name: "أظهر الإجابة" }).click();
  await page.getByRole("button", { name: "كنت أعرفها" }).click();
  await expect(page.getByText(/^السؤال 2 من \d+$/)).toBeVisible();

  await page.goto("/ar");
  await page.getByRole("link", { name: "أكمل المقابلة" }).click();
  await expect(page.getByText(/^السؤال 2 من \d+$/)).toBeVisible();

  // Ending it early asks first. Escape, and the way back, change nothing.
  const finishNow = page.getByRole("button", { name: "أنهِ المقابلة الآن" });
  const question = page.getByRole("alertdialog", { name: "هل تنهي المقابلة الآن؟" });
  await finishNow.click();
  await expect(question).toBeVisible();
  await expect(question.getByRole("button", { name: "أكمل المقابلة" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(question).toBeHidden();
  await finishNow.click();
  await question.getByRole("button", { name: "أكمل المقابلة" }).click();
  await expect(question).toBeHidden();
  await expect(page.getByText(/^السؤال 2 من \d+$/)).toBeVisible();
  await finishNow.click();
  await question.getByRole("button", { name: "أنهِ المقابلة", exact: true }).click();
  await expect(page.getByRole("heading", { name: "ملخص المقابلة" })).toBeVisible();
});

test("the interview summary counts skipped questions apart, and leads to the ones that were missed", async ({ page }) => {
  const m = messages.en;
  const press = (name: string) => page.getByRole("button", { name, exact: true }).click();
  await freshStart(page, "/en/mock");
  await press(m.mock.start);
  await press(m.question.showAnswer);
  await press(m.question.knew);
  await expect(page.getByText("Question 2 of 5")).toBeVisible();
  const missed = await page.getByRole("heading", { level: 1 }).innerText();
  await press(m.question.showAnswer);
  await press(m.question.didNotKnow);
  for (let i = 0; i < 3; i++) await press(m.mock.skip);

  await expect(page.getByText(/^You knew 1 of 5, in /)).toBeVisible();
  await expect(page.getByText("You did not answer 3 questions.")).toBeVisible();
  const weak = page.getByRole("region", { name: m.mock.weakTitle }).getByRole("listitem");
  await expect(weak).toHaveCount(1);
  await expect(weak).toContainText("Missed 1 of ");

  await page.getByRole("link", { name: m.mock.toReview }).click();
  await expect(page).toHaveURL(/\/en\/search\?missed=1$/);
  await expect(page.getByRole("checkbox", { name: m.search.missed })).toBeChecked();
  await expect(page.getByText("1 result", { exact: true })).toBeVisible();
  await expect(page.locator('main a[href*="/questions/"]')).toContainText(missed);
});

test("the language switch keeps the same page and sets the direction", async ({ page }) => {
  await page.goto("/ar/topics/closures");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.getByRole("link", { name: "Read this page in English" }).click();
  await expect(page).toHaveURL(/\/en\/topics\/closures$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
