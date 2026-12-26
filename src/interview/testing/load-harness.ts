import vm from "node:vm";
import { HARNESS_SOURCE, type RunRequest, type RunResult } from "../runner/harness";

/**
 * Tests only: loads the same harness string the browser sandbox runs, in a fresh Node VM
 * context with its own console, and returns its runSuite function.
 */
export function loadHarness(): (request: RunRequest) => Promise<RunResult> {
  const context = vm.createContext({
    console: { log() {}, info() {}, warn() {}, error() {}, debug() {} },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  });
  vm.runInContext(HARNESS_SOURCE, context);
  const run = context.codemapRunSuite as (request: RunRequest) => Promise<RunResult>;
  // Results come from another realm; copy them so toEqual compares plain values.
  return async (request) => JSON.parse(JSON.stringify(await run(request)));
}
