import { defineConfig } from "@playwright/test";
import base from "./playwright.config";
import { local } from "./e2e/account/local-supabase";

// Google sign-in and syncing against a Supabase on this computer. Start it first:
//   npx supabase start -x realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor
// This builds the site with the address and the public key of that local Supabase, never with
// those in .env.local. Run `npm run build` again afterwards for a normal build.
// The base is spread, not passed on: otherwise its web server would be started as well.
export default defineConfig({
  ...base,
  testDir: "e2e/account",
  testIgnore: [],
  // One test waits until the auth client has given up on a server that is down.
  timeout: 90_000,
  webServer: {
    command: "npm run build && npx next start -p 3100",
    url: "http://localhost:3100/ar",
    env: { NEXT_PUBLIC_SUPABASE_URL: local().url, NEXT_PUBLIC_SUPABASE_ANON_KEY: local().publishable },
    timeout: 240_000,
  },
});
