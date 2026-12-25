import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    // One file at a time: other projects' tests may be running on this machine, and the jsdom
    // file is slow to start when it has to share the CPU.
    fileParallelism: false,
  },
});
