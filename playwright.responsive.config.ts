import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// The whole responsive matrix, in the browsers of Chrome, Safari and Firefox. Run `npm run build`
// first and, once, `npx playwright install webkit firefox`.
export default defineConfig(base, {
  testDir: "e2e/responsive",
  testIgnore: [],
  // One test measures a page at more than 80 sizes.
  timeout: 180_000,
  fullyParallel: true,
  workers: 2,
  use: { channel: undefined },
  projects: [
    { name: "chromium", use: { channel: "chrome" } },
    { name: "webkit", use: { browserName: "webkit" } },
    { name: "firefox", use: { browserName: "firefox" } },
  ],
});
