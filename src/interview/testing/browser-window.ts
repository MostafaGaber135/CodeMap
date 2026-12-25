// Tests only: a browser DOM (jsdom) for code samples. Load it inside a hook with BROWSER_TIMEOUT_MS
// rather than as the file's test environment: on a busy machine jsdom can take longer to start
// than Vitest allows a worker to start.

export type BrowserWindow = Window & typeof globalThis;

export const BROWSER_TIMEOUT_MS = 180_000;

export async function createBrowserWindow(): Promise<BrowserWindow> {
  // @ts-expect-error -- jsdom ships no type declarations; the tests only need its window.
  const { JSDOM } = (await import("jsdom")) as { JSDOM: new (html: string, options: { url: string }) => { window: BrowserWindow } };
  return new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" }).window;
}
