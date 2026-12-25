// The test harness that runs a learner's code. It is a plain JavaScript string so that the
// exact same code runs inside the sandboxed Web Worker (see sandbox.ts) and in the Node tests.
//
// It defines `scope.codemapRunSuite(request)` and returns:
//   { kind: "done", logs, tests: [{ pass, actual, error }] }
//   { kind: "compile-error", logs, error }
//   { kind: "missing-function", logs }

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

export const HARNESS_SOURCE = String.raw`
(function (scope) {
  "use strict";

  var MAX_LOG_LINES = ${MAX_LOG_LINES};
  var MAX_LINE_LENGTH = ${MAX_LINE_LENGTH};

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

  function runSuite(request) {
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

      var tests = request.tests.map(function (test) {
        try {
          var actual = new Function(request.functionName, test.code)(fn);
          return { pass: sameJson(actual, test.expected), actual: format(actual, 1) };
        } catch (error) {
          return { pass: false, error: describeError(error) };
        }
      });
      return { kind: "done", logs: logs, tests: tests };
    } finally {
      methods.forEach(function (m) { con[m] = originals[m]; });
    }
  }

  scope.codemapRunSuite = runSuite;
})(typeof self !== "undefined" ? self : globalThis);
`;
