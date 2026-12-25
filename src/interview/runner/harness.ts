// The test harness that runs a learner's code. It is a plain JavaScript string so that the
// exact same code runs inside the sandboxed Web Worker (see sandbox.ts) and in the Node tests.
//
// It defines `scope.codemapRunSuite(request)` and returns:
//   { kind: "done", logs, tests: [{ pass, actual, error }] }
//   { kind: "compile-error", logs, error }
//   { kind: "missing-function", logs }
//
// The returned value is a Promise: a test may be async (for promises and timers). A test gets two
// arguments: the learner's function, under its own name, and `clock`, a fake clock it can install
// to control setTimeout, setInterval and Date.now (clock.tick(ms), await clock.tickAsync(ms)).
// The harness always uninstalls the clock after each test. An async test that has not finished
// after ASYNC_TEST_LIMIT_MS fails, so a promise that never settles does not hang the run.

export interface RunRequest {
  code: string;
  functionName: string;
  tests: { code: string; expected: unknown }[];
}

export interface TestOutcome {
  pass: boolean;
  /** The returned value, formatted for display. */
  actual?: string;
  /** "TypeError: x is not a function" when the test threw. */
  error?: string;
}

export type RunResult =
  | { kind: "done"; logs: string[]; tests: TestOutcome[] }
  | { kind: "compile-error"; logs: string[]; error: string }
  | { kind: "missing-function"; logs: string[] }
  /** Added by the page, never by the harness: */
  | { kind: "timeout"; logs: string[] }
  | { kind: "sandbox-error"; logs: string[]; error: string };

export const MAX_LOG_LINES = 100;
export const MAX_LINE_LENGTH = 500;
export const ASYNC_TEST_LIMIT_MS = 500;

export const HARNESS_SOURCE = String.raw`
(function (scope) {
  "use strict";

  var MAX_LOG_LINES = ${MAX_LOG_LINES};
  var MAX_LINE_LENGTH = ${MAX_LINE_LENGTH};
  var ASYNC_TEST_LIMIT_MS = ${ASYNC_TEST_LIMIT_MS};
  var realSetTimeout = scope.setTimeout;
  var realClearTimeout = scope.clearTimeout;
  var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

  // A fake clock for tests of debounce, throttle, retry... Time starts at a fixed date.
  function makeClock() {
    var START = 1767225600000; // 2026-01-01T00:00:00Z
    var now = 0;
    var nextId = 1;
    var timers = [];
    var saved = null;
    function add(fn, ms, args, repeat) {
      var delay = Math.max(0, Number(ms) || 0);
      var id = nextId++;
      timers.push({ id: id, at: now + delay, fn: fn, args: args, every: repeat ? Math.max(1, delay) : 0 });
      return id;
    }
    function remove(id) {
      timers = timers.filter(function (t) { return t.id !== id; });
    }
    function nextDue(end) {
      var due = null;
      timers.forEach(function (t) {
        if (t.at <= end && (!due || t.at < due.at || (t.at === due.at && t.id < due.id))) due = t;
      });
      return due;
    }
    function fire(t) {
      now = t.at;
      if (t.every) t.at += t.every;
      else remove(t.id);
      if (typeof t.fn === "function") t.fn.apply(null, t.args);
    }
    function flushMicrotasks() {
      return new Promise(function (resolve) { realSetTimeout(resolve, 0); });
    }
    return {
      install: function () {
        if (saved) return;
        saved = {
          setTimeout: scope.setTimeout, clearTimeout: scope.clearTimeout,
          setInterval: scope.setInterval, clearInterval: scope.clearInterval, now: Date.now,
        };
        scope.setTimeout = function (fn, ms) { return add(fn, ms, Array.prototype.slice.call(arguments, 2), false); };
        scope.setInterval = function (fn, ms) { return add(fn, ms, Array.prototype.slice.call(arguments, 2), true); };
        scope.clearTimeout = remove;
        scope.clearInterval = remove;
        Date.now = function () { return START + now; };
      },
      uninstall: function () {
        if (!saved) return;
        scope.setTimeout = saved.setTimeout; scope.clearTimeout = saved.clearTimeout;
        scope.setInterval = saved.setInterval; scope.clearInterval = saved.clearInterval;
        Date.now = saved.now;
        saved = null;
        timers = [];
      },
      /** Moves time forward, running every timer that falls due, in order. */
      tick: function (ms) {
        var end = now + Math.max(0, Number(ms) || 0);
        for (var t = nextDue(end); t; t = nextDue(end)) fire(t);
        now = end;
      },
      /** Like tick, but lets promises settle before and after each timer. */
      tickAsync: async function (ms) {
        var end = now + Math.max(0, Number(ms) || 0);
        await flushMicrotasks();
        for (var t = nextDue(end); t; t = nextDue(end)) {
          fire(t);
          await flushMicrotasks();
        }
        now = end;
      },
      /** Lets pending promises settle without moving time. */
      flush: flushMicrotasks,
      pending: function () { return timers.length; },
    };
  }

  function withLimit(promise) {
    // No Promise.race or .finally here: a test may replace those to check that the learner's
    // code does not use them, and the harness must keep working while they are replaced.
    return new Promise(function (resolve, reject) {
      var timer = realSetTimeout(function () {
        reject(new Error("the test did not finish within " + ASYNC_TEST_LIMIT_MS / 1000 + " seconds (a promise that never settles?)"));
      }, ASYNC_TEST_LIMIT_MS);
      promise.then(
        function (value) { realClearTimeout(timer); resolve(value); },
        function (error) { realClearTimeout(timer); reject(error); },
      );
    });
  }

  function format(value, depth, seen) {
    depth = depth || 0;
    seen = seen || [];
    if (typeof value === "string") return depth === 0 ? value : JSON.stringify(value);
    if (value === undefined) return "undefined";
    if (value === null || typeof value === "number" || typeof value === "boolean") {
      return Object.is(value, -0) ? "-0" : String(value);
    }
    if (typeof value === "bigint") return value + "n";
    if (typeof value === "symbol") return value.toString();
    if (typeof value === "function") return "[Function " + (value.name || "anonymous") + "]";
    if (seen.indexOf(value) !== -1) return "[Circular]";
    if (depth > 4) return Array.isArray(value) ? "[Array]" : "[Object]";
    var next = seen.concat([value]);
    if (value instanceof Error) return value.name + ": " + value.message;
    if (Array.isArray(value)) {
      return "[" + value.map(function (v) { return format(v, depth + 1, next); }).join(", ") + "]";
    }
    var keys = Object.keys(value);
    if (keys.length === 0) return "{}";
    return "{ " + keys.map(function (k) {
      return (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ": " + format(value[k], depth + 1, next);
    }).join(", ") + " }";
  }

  // Equality for JSON expectations: arrays by order, plain objects by keys.
  function sameJson(actual, expected) {
    if (expected === null || typeof expected !== "object") return Object.is(actual, expected);
    if (actual === null || typeof actual !== "object") return false;
    if (Array.isArray(expected)) {
      if (!Array.isArray(actual) || actual.length !== expected.length) return false;
      for (var i = 0; i < expected.length; i++) if (!sameJson(actual[i], expected[i])) return false;
      return true;
    }
    if (Array.isArray(actual)) return false;
    var keys = Object.keys(expected);
    if (Object.keys(actual).length !== keys.length) return false;
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      if (!Object.prototype.hasOwnProperty.call(actual, k) || !sameJson(actual[k], expected[k])) return false;
    }
    return true;
  }

  function describeError(error) {
    if (error && typeof error === "object" && "message" in error) {
      return (error.name || "Error") + ": " + error.message;
    }
    return "Thrown: " + format(error, 1);
  }

  async function runSuite(request) {
    var logs = [];
    var con = scope.console;
    var originals = {};
    var methods = ["log", "info", "warn", "error", "debug"];
    methods.forEach(function (m) {
      originals[m] = con[m];
      con[m] = function () {
        if (logs.length >= MAX_LOG_LINES) return;
        var line = Array.prototype.map.call(arguments, function (a) { return format(a); }).join(" ");
        logs.push(line.length > MAX_LINE_LENGTH ? line.slice(0, MAX_LINE_LENGTH) + "…" : line);
      };
    });

    try {
      var fn;
      try {
        fn = new Function(
          request.code + "\n;return typeof " + request.functionName + ' === "function" ? ' +
            request.functionName + " : undefined;"
        )();
      } catch (error) {
        return { kind: "compile-error", logs: logs, error: describeError(error) };
      }
      if (typeof fn !== "function") return { kind: "missing-function", logs: logs };

      var tests = [];
      for (var i = 0; i < request.tests.length; i++) {
        var test = request.tests[i];
        var clock = makeClock();
        try {
          var actual = await withLimit(new AsyncFunction(request.functionName, "clock", test.code)(fn, clock));
          tests.push({ pass: sameJson(actual, test.expected), actual: format(actual, 1) });
        } catch (error) {
          tests.push({ pass: false, error: describeError(error) });
        } finally {
          clock.uninstall();
        }
      }
      return { kind: "done", logs: logs, tests: tests };
    } finally {
      methods.forEach(function (m) { con[m] = originals[m]; });
    }
  }

  scope.codemapRunSuite = runSuite;
})(typeof self !== "undefined" ? self : globalThis);
`;
