import { expect, test as base, type Browser, type BrowserContext, type Page } from "@playwright/test";
import en from "../../src/interview/i18n/messages/en";
import { FakeGoogle } from "./fake-google";
import { admin, findUser, local, newEmail } from "./local-supabase";

// The account as a learner uses it, with the real site, session and database. Only Google is played
// by fake-google.ts.

const m = en.account;
const SUPABASE = /^http:\/\/(127\.0\.0\.1|localhost):54321\//;
const google = new FakeGoogle();

/** Each device is a browser of its own: nothing is shared but the account. */
interface Device {
  context: BrowserContext;
  page: Page;
}

const test = base.extend<{ device: () => Promise<Device>; email: string }>({
  email: async ({}, provide) => provide(newEmail("learner")),
  device: async ({ browser }, provide) => {
    const opened: BrowserContext[] = [];
    await provide(async () => {
      const device = await openDevice(browser);
      opened.push(device.context);
      return device;
    });
    for (const context of opened) await context.close();
  },
});

test.beforeAll(() => google.start());
test.afterAll(() => google.stop());

async function openDevice(browser: Browser): Promise<Device> {
  const context = await browser.newContext({ baseURL: "http://localhost:3100", locale: "en" });
  await context.route(/\/auth\/v1\/authorize\?.*provider=google/, async (route) => {
    const answer = await route.fetch({ url: route.request().url().replace("provider=google", "provider=keycloak"), maxRedirects: 0 });
    // Supabase knows the stand-in by the name this computer has inside Docker.
    const next = answer.headers().location.replace("host.docker.internal", "127.0.0.1");
    await route.fulfill({ contentType: "text/html", body: `<script>location.replace(${JSON.stringify(next)})</script>` });
  });
  return { context, page: await context.newPage() };
}

const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).filter({ visible: true }).first().click();
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("codemap.data") ?? "{}"));
const noteBox = (page: Page) => page.locator("textarea:visible");
const syncLine = (page: Page, text: string) => expect(page.locator("#account").getByText(text)).toBeVisible({ timeout: 15_000 });

/** Opens a page and waits until it answers: the theme button shows its icon from then on. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("header button svg").first()).toBeAttached();
  await expect(page.locator("header .opacity-0")).toHaveCount(0);
}

async function openProgress(page: Page) {
  await open(page, "/en/progress");
  await expect(page.locator("#account")).toBeVisible();
}

async function signIn(page: Page, email: string) {
  google.next = email;
  await openProgress(page);
  await press(page, m.signIn);
  await expect(page.locator("#account").getByText(email)).toBeVisible({ timeout: 15_000 });
  await syncLine(page, m.sync.saved);
}

async function writeNote(page: Page, question: string, text: string) {
  await open(page, `/en/questions/${question}`);
  await noteBox(page).fill(text);
  await expect.poll(async () => (await saved(page)).notes?.[`question:${question}`]?.text).toBe(text);
}

/** What another device brings is there after the page has looked at the account again. */
async function look(page: Page) {
  await openProgress(page);
  await syncLine(page, m.sync.saved);
}

async function rowOf(email: string) {
  const user = await findUser(email);
  const { data } = await admin().from("learner_data").select("data, version").eq("user_id", user!.id).maybeSingle();
  return data;
}

test("signing in returns to the same page, joins this browser's data and leaves a clean address", async ({ device, email }) => {
  const { page } = await device();
  await writeNote(page, "js-equality", "written before signing in");
  await open(page, "/en/search?q=closure&level=mid");
  google.next = email;
  await page.getByRole("button", { name: m.menu, exact: true }).click();
  await press(page, m.signIn);
  await expect(page.getByText(m.notice["signed-in"])).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL("http://localhost:3100/en/search?q=closure&level=mid");
  await expect(page.getByRole("searchbox")).toHaveValue("closure");
  await look(page);
  expect((await rowOf(email))!.data.notes["question:js-equality"].text).toBe("written before signing in");
  // Reloading and another language change nothing.
  await open(page, "/ar/progress");
  await expect(page.locator("#account").getByText(email)).toBeVisible();
});

test("two devices: everything arrives on both, both first notes are kept, and a cleared note stays cleared", async ({ device, email }) => {
  const [phone, laptop] = [await device(), await device()];
  await writeNote(phone.page, "js-equality", "note from the phone");
  await open(phone.page, "/en/challenges/js-once");
  await phone.page.locator(".cm-content").click();
  await phone.page.keyboard.insertText("// phone code\n");
  await expect.poll(async () => JSON.stringify((await saved(phone.page)).challenges)).toContain("phone code");
  await writeNote(laptop.page, "js-equality", "note from the laptop");
  await press(laptop.page, en.question.showAnswer);
  await press(laptop.page, en.question.didNotKnow);
  await signIn(phone.page, email);
  await signIn(laptop.page, email);
  await look(phone.page);

  for (const { page } of [phone, laptop]) {
    const data = await saved(page);
    expect(data.notes["question:js-equality"].text).toContain("note from the phone");
    expect(data.notes["question:js-equality"].text).toContain("note from the laptop");
    expect(data.challenges["js-once"].code).toContain("phone code");
    expect(data.questions["js-equality"].review.step).toBe(0);
  }

  await writeNote(laptop.page, "js-equality", "");
  await look(laptop.page);
  await look(phone.page);
  await open(phone.page, "/en/questions/js-equality");
  await expect(noteBox(phone.page)).toHaveValue("");
});

test("a page that is open shows what another device changed when the learner comes back to it", async ({ device, email }) => {
  const [phone, laptop] = [await device(), await device()];
  await signIn(phone.page, email);
  await signIn(laptop.page, email);
  await open(laptop.page, "/en/questions/js-equality");
  await laptop.page.waitForTimeout(3_000);
  await writeNote(phone.page, "js-equality", "news");
  await look(phone.page);
  await laptop.page.waitForTimeout(8_000);
  await laptop.page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(noteBox(laptop.page)).toHaveValue("news", { timeout: 10_000 });
  // Typing goes on from there.
  await noteBox(laptop.page).fill("news, and more");
  await look(laptop.page);
  expect((await rowOf(email))!.data.notes["question:js-equality"].text).toBe("news, and more");
});

test("two tabs of one browser do not erase each other's work", async ({ device, email }) => {
  const { context, page } = await device();
  await signIn(page, email);
  const other = await context.newPage();
  await open(other, "/en/questions/js-closures-loop");
  await open(page, "/en/questions/js-equality");
  await Promise.all([noteBox(page).fill("first tab"), noteBox(other).fill("second tab")]);
  await expect.poll(async () => Object.keys((await rowOf(email))?.data.notes ?? {}).length, { timeout: 15_000 }).toBe(2);
  const { notes } = await saved(page);
  expect(notes["question:js-equality"].text).toBe("first tab");
  expect(notes["question:js-closures-loop"].text).toBe("second tab");
});

test("works offline and saves to the account when the connection is back", async ({ device, email }) => {
  const { context, page } = await device();
  await signIn(page, email);
  await open(page, "/en/questions/js-equality");
  await context.setOffline(true);
  await noteBox(page).fill("written offline");
  await expect(page.getByText(en.notes.saved, { exact: true }).filter({ visible: true })).toBeVisible();
  await page.getByRole("button", { name: m.menu, exact: true }).click();
  await expect(page.getByText(m.sync.offline).filter({ visible: true })).toBeVisible({ timeout: 15_000 });
  await context.setOffline(false);
  await expect(page.getByText(m.sync.saved).filter({ visible: true })).toBeVisible({ timeout: 15_000 });
  expect((await rowOf(email))!.data.notes["question:js-equality"].text).toBe("written offline");
});

for (const [what, status] of [["paused", 540], ["down", 503], ["busy", 429]] as const) {
  test(`Supabase is ${what}: the learner stays signed in, the site works, and saving goes on later`, async ({ device, email }) => {
    const { context, page } = await device();
    await signIn(page, email);
    await context.route(SUPABASE, (route) => route.fulfill({ status, json: { message: what } }));
    // An expired session is what makes the auth client ask for a new one, and give up if it gets a no.
    await page.evaluate(() => {
      const session = JSON.parse(localStorage.getItem("codemap.session")!);
      localStorage.setItem("codemap.session", JSON.stringify({ ...session, expires_at: 1 }));
    });
    await writeNote(page, "js-equality", `written while ${what}`);
    await openProgress(page);
    await expect(page.locator("#account").getByText(m.sync.offline)).toBeVisible({ timeout: 40_000 });
    await context.unroute(SUPABASE);
    await look(page);
    expect((await rowOf(email))!.data.notes["question:js-equality"].text).toBe(`written while ${what}`);
  });
}

test("signing in while Supabase is not reachable says so and stays on the page", async ({ device }) => {
  const { context, page } = await device();
  await context.route(SUPABASE, (route) => route.abort());
  await openProgress(page);
  await press(page, m.signIn);
  await expect(page.getByText(m.notice.unreachable).filter({ visible: true })).toBeVisible();
  await expect(page).toHaveURL(/\/en\/progress$/);
  await expect(page.getByRole("button", { name: m.signIn }).filter({ visible: true })).toBeEnabled();
});

test("cancelling at Google leaves everything as it was", async ({ device }) => {
  const { page } = await device();
  await writeNote(page, "js-equality", "still here");
  google.next = null;
  await openProgress(page);
  await press(page, m.signIn);
  await expect(page.getByText(m.notice["sign-in-cancelled"])).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/en\/progress$/);
  expect((await saved(page)).notes["question:js-equality"].text).toBe("still here");
});

test("a sign-in code this browser did not ask for is ignored", async ({ device }) => {
  const { page } = await device();
  const asked: string[] = [];
  page.on("request", (request) => SUPABASE.test(request.url()) && asked.push(request.url()));
  await open(page, "/en/progress?code=somebody-elses-code");
  await expect(page).toHaveURL(/\/en\/progress$/);
  await expect(page.getByRole("button", { name: m.signIn }).filter({ visible: true })).toBeVisible();
  expect(asked).toEqual([]);
});

test("signing out can keep the data here or remove it, and the account keeps it either way", async ({ device, email }) => {
  const { page } = await device();
  await writeNote(page, "js-equality", "mine");
  await signIn(page, email);
  await press(page, en.theme.toDark);

  await press(page, m.signOut);
  await press(page, m.signOutKeep);
  await expect(page.getByRole("button", { name: m.signIn }).filter({ visible: true })).toBeVisible();
  expect((await saved(page)).notes["question:js-equality"].text).toBe("mine");
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith("codemap.session")))).toEqual([]);

  // The same person comes back: the note is there once, not twice.
  await signIn(page, email);
  expect((await saved(page)).notes["question:js-equality"].text).toBe("mine");
  await press(page, m.signOut);
  await press(page, m.signOutRemove);
  await expect(page.getByRole("button", { name: m.signIn }).filter({ visible: true })).toBeVisible();
  const left = await saved(page);
  expect(left.notes).toEqual({});
  expect(left.prefs.theme).toBe("dark");
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage))).toEqual(["codemap.data"]);
  expect((await rowOf(email))!.data.notes["question:js-equality"].text).toBe("mine");
});

test("signing out with unsaved work warns before it can be removed, also offline", async ({ device, email }) => {
  const { context, page } = await device();
  await signIn(page, email);
  await context.route(SUPABASE, (route) => route.abort());
  await writeNote(page, "js-equality", "only here");
  await openProgress(page);
  await press(page, m.signOut);
  await expect(page.getByText(m.signOutUnsaved)).toBeVisible();
  await press(page, m.signOutRemove);
  await expect(page.getByRole("button", { name: m.signIn }).filter({ visible: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage))).toEqual(["codemap.data"]);
});

test("deleting asks first, then removes the account, its data and the copy here; other devices are signed out", async ({ device, email }) => {
  const [here, other] = [await device(), await device()];
  await writeNote(here.page, "js-equality", "to be deleted");
  await signIn(here.page, email);
  await signIn(other.page, email);

  await press(here.page, m.delete);
  await expect(here.page.getByRole("button", { name: m.deleteCancel })).toBeFocused();
  await here.page.keyboard.press("Escape");
  expect(await findUser(email)).toBeTruthy();

  // When the server cannot do it, nothing is removed here either.
  await here.context.route(/rpc\/delete_my_account/, (route) => route.abort());
  await press(here.page, m.delete);
  await press(here.page, m.deleteConfirm);
  await expect(here.page.getByText(m.notice["delete-failed"])).toBeVisible({ timeout: 15_000 });
  expect((await saved(here.page)).notes["question:js-equality"].text).toBe("to be deleted");
  await here.context.unroute(/rpc\/delete_my_account/);

  await press(here.page, m.delete);
  await press(here.page, m.deleteConfirm);
  await expect(here.page.getByText(m.notice.deleted)).toBeVisible({ timeout: 15_000 });
  expect((await saved(here.page)).notes).toEqual({});
  expect(await here.page.evaluate(() => Object.keys(localStorage))).toEqual(["codemap.data"]);
  expect(await findUser(email)).toBeUndefined();
  const rows = await admin().from("learner_data").select("data");
  expect(JSON.stringify(rows.data)).not.toContain("to be deleted");

  await openProgress(other.page);
  await expect(other.page.getByText(m.notice["signed-out"])).toBeVisible({ timeout: 15_000 });
  expect((await saved(other.page)).notes["question:js-equality"].text).toBe("to be deleted");
  expect(await findUser(email)).toBeUndefined();
});

test("another person on the same browser never gets the first one's data after it was removed", async ({ device, email }) => {
  const { page } = await device();
  await writeNote(page, "js-equality", "private to the first");
  await signIn(page, email);
  await press(page, m.signOut);
  await press(page, m.signOutRemove);
  const second = newEmail("second");
  await signIn(page, second);
  expect(JSON.stringify(await saved(page))).not.toContain("private to the first");
  expect(JSON.stringify((await rowOf(second))?.data ?? {})).not.toContain("private to the first");
});

test("learner code in the challenge runner cannot reach the session", async ({ device, email }) => {
  const { context, page } = await device();
  await signIn(page, email);
  const token = await page.evaluate(() => JSON.parse(localStorage.getItem("codemap.session")!).access_token as string);
  const sent: string[] = [];
  context.on("request", (request) => sent.push(request.url() + (request.postData() ?? "")));
  await open(page, "/en/challenges/js-once");
  await page.locator(".cm-content").click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText(`function once() {
return function () {
const out = {};
const attempt = (name, fn) => { try { out[name] = String(fn()).slice(0, 40); } catch (e) { out[name] = e.name; } };
attempt("localStorage", () => localStorage.getItem("codemap.session"));
attempt("sessionStorage", () => sessionStorage.length);
attempt("cookie", () => document.cookie);
attempt("parent", () => parent.localStorage.length);
attempt("opener", () => opener.document);
attempt("indexedDB", () => indexedDB.open("x"));
attempt("channel", () => new BroadcastChannel("codemap.session").name);
attempt("fetch", () => { fetch("${local().url}/auth/v1/user"); return "asked"; });
attempt("cookieStore", () => cookieStore.getAll());
attempt("import", () => { import("http://localhost:3100/en"); return "asked"; });
out.origin = self.location.origin;
return out;
};
}`);
  await press(page, en.challenge.run);
  const result = page.locator("li").filter({ has: page.locator("summary") }).first().locator("summary code").last();
  await expect(result).toContainText("origin", { timeout: 10_000 });
  const text = await result.innerText();
  for (const name of ["localStorage", "sessionStorage", "cookie", "parent", "opener"]) expect(text, name).toMatch(new RegExp(`${name}: "(ReferenceError|SecurityError|TypeError)"`));
  expect(text).toContain('indexedDB: "SecurityError"');
  expect(text).toContain('origin: "null"');
  expect(text).not.toContain(token.slice(0, 20));
  // The page's own sync may talk to Supabase; nothing may carry the session anywhere else.
  expect(sent.filter((line) => line.includes(token))).toEqual([]);
});
