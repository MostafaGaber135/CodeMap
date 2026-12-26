// Runs Vitest from the project's real path. On Windows a terminal opened at "c:\..." (lower-case
// drive) makes Vitest load itself twice and fail with "failed to find the runner";
// realpathSync.native returns the path with its true case ("C:\..."). Elsewhere it changes nothing.
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import path from "node:path";

const cwd = realpathSync.native(process.cwd());
const bin = path.join(cwd, "node_modules", "vitest", "vitest.mjs");
const result = spawnSync(process.execPath, [bin, ...process.argv.slice(2)], { cwd, stdio: "inherit" });
process.exit(result.status ?? 1);
