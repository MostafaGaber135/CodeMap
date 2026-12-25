import { defineConfig } from "@playwright/test";

// Browser tests for the risky parts (code runner isolation and timeout, saved progress).
// Uses the installed Google Chrome, so no browser download. Run `npm run build` first.
export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3100",
    channel: "chrome",
    trace: "off",
  },
  webServer: {
    command: "npx next start -p 3100",
    url: "http://localhost:3100/ar",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
