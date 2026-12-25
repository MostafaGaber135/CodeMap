// Common wrong answers to each challenge. content.test.ts runs every one of them and requires it
// to fail at least `minFailing` tests, so the test cases catch real mistakes, not only empty code.
// Add one here whenever a learner finds a wrong answer that passes.

export interface WrongSolution {
  challengeId: string;
  /** What is wrong with it, in a few words. */
  mistake: string;
  minFailing: number;
  code: string;
}

export const wrongSolutions: WrongSolution[] = [
  // ---- once ----------------------------------------------------------------------------------
  {
    challengeId: "js-once",
    mistake: "no memory: calls fn every time",
    minFailing: 3,
    code: `function once(fn) {
  return function (...args) {
    return fn.apply(this, args);
  };
}`,
  },
  {
    challengeId: "js-once",
    mistake: "runs once but forgets the result",
    minFailing: 3,
    code: `function once(fn) {
  let called = false;
  return function (...args) {
    if (!called) {
      called = true;
      return fn.apply(this, args);
    }
  };
}`,
  },
  {
    challengeId: "js-once",
    mistake: "uses the result as the flag (if (!result))",
    minFailing: 2,
    code: `function once(fn) {
  let result;
  return function (...args) {
    if (!result) result = fn.apply(this, args);
    return result;
  };
}`,
  },
  {
    challengeId: "js-once",
    mistake: "uses result === undefined as the flag",
    minFailing: 1,
    code: `function once(fn) {
  let result;
  return function (...args) {
    if (result === undefined) result = fn.apply(this, args);
    return result;
  };
}`,
  },
  {
    challengeId: "js-once",
    mistake: "arrow function: loses this",
    minFailing: 2,
    code: `function once(fn) {
  let called = false;
  let result;
  return (...args) => {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
}`,
  },
  {
    challengeId: "js-once",
    mistake: "passes only the first argument",
    minFailing: 2,
    code: `function once(fn) {
  let called = false;
  let result;
  return function (arg) {
    if (!called) {
      called = true;
      result = fn.call(this, arg);
    }
    return result;
  };
}`,
  },
  {
    challengeId: "js-once",
    mistake: "flag shared by every function once returns",
    minFailing: 3,
    code: `let called = false;
let result;

function once(fn) {
  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}`,
  },

  // ---- deepEqual -----------------------------------------------------------------------------
  {
    challengeId: "js-deep-equal",
    mistake: "one line: JSON.stringify(a) === JSON.stringify(b)",
    minFailing: 3,
    code: `function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}`,
  },
  {
    challengeId: "js-deep-equal",
    mistake: "only ===",
    minFailing: 3,
    code: `function deepEqual(a, b) {
  return a === b;
}`,
  },
  {
    challengeId: "js-deep-equal",
    mistake: "shallow: compares values with === one level deep",
    minFailing: 2,
    code: `function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => a[k] === b[k]);
}`,
  },
  {
    challengeId: "js-deep-equal",
    mistake: "checks only the keys of a (no length check)",
    minFailing: 3,
    code: `function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  return Object.keys(a).every((k) => deepEqual(a[k], b[k]));
}`,
  },
  {
    challengeId: "js-deep-equal",
    mistake: "forgets that an array is not a plain object",
    minFailing: 1,
    code: `function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
}`,
  },
  {
    challengeId: "js-deep-equal",
    mistake: 'forgets that typeof null is "object"',
    minFailing: 1,
    code: `function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
}`,
  },
  {
    challengeId: "js-deep-equal",
    mistake: "does not check that b has the key",
    minFailing: 1,
    code: `function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a);
  if (keysA.length !== Object.keys(b).length) return false;
  return keysA.every((k) => deepEqual(a[k], b[k]));
}`,
  },
  {
    challengeId: "js-deep-equal",
    mistake: "== instead of === for simple values",
    minFailing: 1,
    code: `function deepEqual(a, b) {
  if (a == b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
}`,
  },
  {
    challengeId: "js-deep-equal",
    mistake: "ignores array order (sorts first)",
    minFailing: 1,
    code: `function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    a = [...a].sort();
    b = [...b].sort();
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
}`,
  },
];
