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
  // ---- typeOf --------------------------------------------------------------------------------
  {
    challengeId: "js-type-of",
    mistake: "plain typeof",
    minFailing: 4,
    code: `function typeOf(value) {
  return typeof value;
}`,
  },
  {
    challengeId: "js-type-of",
    mistake: "forgets null",
    minFailing: 1,
    code: `function typeOf(value) {
  if (Array.isArray(value)) return "array";
  if (value instanceof Date) return "date";
  if (value instanceof RegExp) return "regexp";
  if (value instanceof Map) return "map";
  if (value instanceof Set) return "set";
  return typeof value;
}`,
  },
  {
    challengeId: "js-type-of",
    mistake: "Object.prototype.toString for everything",
    minFailing: 1,
    code: `function typeOf(value) {
  return Object.prototype.toString.call(value).slice(8, -1).toLowerCase();
}`,
  },
  {
    challengeId: "js-type-of",
    mistake: "uses the constructor name",
    minFailing: 1,
    code: `function typeOf(value) {
  if (value === null) return "null";
  if (typeof value !== "object") return typeof value;
  return value.constructor.name.toLowerCase();
}`,
  },
  // ---- memoize -------------------------------------------------------------------------------
  {
    challengeId: "js-memoize",
    mistake: "keys only by the first argument",
    minFailing: 1,
    code: `function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    if (!cache.has(args[0])) cache.set(args[0], fn(...args));
    return cache.get(args[0]);
  };
}`,
  },
  {
    challengeId: "js-memoize",
    mistake: "uses a plain object, so 1 and \"1\" share a key",
    minFailing: 1,
    code: `function memoize(fn) {
  const cache = {};
  return function (...args) {
    const key = args.join(",");
    if (!(key in cache)) cache[key] = fn(...args);
    return cache[key];
  };
}`,
  },
  {
    challengeId: "js-memoize",
    mistake: "checks the cached value instead of the key",
    minFailing: 2,
    code: `function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (!cache.get(key)) cache.set(key, fn(...args));
    return cache.get(key);
  };
}`,
  },
  {
    challengeId: "js-memoize",
    mistake: "one cache shared by every memoized function",
    minFailing: 3,
    code: `const sharedCache = new Map();
function memoize(fn) {
  return function (...args) {
    const key = JSON.stringify(args);
    if (!sharedCache.has(key)) sharedCache.set(key, fn(...args));
    return sharedCache.get(key);
  };
}`,
  },
  {
    challengeId: "js-memoize",
    mistake: "JSON.stringify(args) alone, so NaN, Infinity and null share a key",
    minFailing: 1,
    code: `function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key);
  };
}`,
  },
  // ---- debounce ------------------------------------------------------------------------------
  {
    challengeId: "js-debounce",
    mistake: "never clears the old timer",
    minFailing: 2,
    code: `function debounce(fn, wait) {
  let timer;
  function debounced(...args) {
    timer = setTimeout(() => fn.apply(this, args), wait);
  }
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}`,
  },
  {
    challengeId: "js-debounce",
    mistake: "keeps the first arguments instead of the last",
    minFailing: 1,
    code: `function debounce(fn, wait) {
  let timer = null;
  let firstArgs = null;
  function debounced(...args) {
    if (!firstArgs) firstArgs = args;
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, firstArgs);
      firstArgs = null;
    }, wait);
  }
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}`,
  },
  {
    challengeId: "js-debounce",
    mistake: "loses this (regular function inside setTimeout)",
    minFailing: 1,
    code: `function debounce(fn, wait) {
  let timer = null;
  function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(function () {
      fn.apply(this, args);
    }, wait);
  }
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}`,
  },
  {
    challengeId: "js-debounce",
    mistake: "runs at once (leading) instead of after the wait",
    minFailing: 4,
    code: `function debounce(fn, wait) {
  let timer = null;
  function debounced(...args) {
    if (timer === null) fn.apply(this, args);
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
    }, wait);
  }
  debounced.cancel = () => {
    clearTimeout(timer);
    timer = null;
  };
  return debounced;
}`,
  },
  {
    challengeId: "js-debounce",
    mistake: "cancel stops the function for good",
    minFailing: 1,
    code: `function debounce(fn, wait) {
  let timer = null;
  let cancelled = false;
  function debounced(...args) {
    if (cancelled) return;
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  }
  debounced.cancel = () => {
    clearTimeout(timer);
    cancelled = true;
  };
  return debounced;
}`,
  },
  // ---- EventEmitter --------------------------------------------------------------------------
  {
    challengeId: "js-event-emitter",
    mistake: "loops over the live array, so removing during emit skips a listener",
    minFailing: 2,
    code: `class EventEmitter {
  constructor() {
    this.events = {};
  }
  on(event, listener) {
    (this.events[event] ||= []).push(listener);
    return () => this.off(event, listener);
  }
  off(event, listener) {
    const list = this.events[event] || [];
    const index = list.indexOf(listener);
    if (index !== -1) list.splice(index, 1);
  }
  once(event, listener) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      listener(...args);
    };
    return this.on(event, wrapper);
  }
  emit(event, ...args) {
    const list = this.events[event] || [];
    for (let i = 0; i < list.length; i++) list[i](...args);
    return list.length > 0;
  }
}`,
  },
  {
    challengeId: "js-event-emitter",
    mistake: "listeners stored outside the class, shared by every instance",
    minFailing: 3,
    code: `const listeners = {};
class EventEmitter {
  on(event, listener) {
    (listeners[event] ||= []).push(listener);
    return () => this.off(event, listener);
  }
  off(event, listener) {
    listeners[event] = (listeners[event] || []).filter((l) => l !== listener);
  }
  once(event, listener) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      listener(...args);
    };
    return this.on(event, wrapper);
  }
  emit(event, ...args) {
    const list = [...(listeners[event] || [])];
    list.forEach((l) => l(...args));
    return list.length > 0;
  }
}`,
  },
  {
    challengeId: "js-event-emitter",
    mistake: "off removes every listener of the event",
    minFailing: 3,
    code: `class EventEmitter {
  #events = new Map();
  on(event, listener) {
    if (!this.#events.has(event)) this.#events.set(event, []);
    this.#events.get(event).push(listener);
    return () => this.off(event, listener);
  }
  off(event) {
    this.#events.delete(event);
  }
  once(event, listener) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      listener(...args);
    };
    return this.on(event, wrapper);
  }
  emit(event, ...args) {
    const list = [...(this.#events.get(event) || [])];
    list.forEach((l) => l(...args));
    return list.length > 0;
  }
}`,
  },
  {
    challengeId: "js-event-emitter",
    mistake: "once does not remove itself, emit always returns true",
    minFailing: 4,
    code: `class EventEmitter {
  #events = new Map();
  on(event, listener) {
    if (!this.#events.has(event)) this.#events.set(event, []);
    this.#events.get(event).push(listener);
    return () => this.off(event, listener);
  }
  off(event, listener) {
    const list = this.#events.get(event) || [];
    const index = list.indexOf(listener);
    if (index !== -1) list.splice(index, 1);
  }
  once(event, listener) {
    return this.on(event, listener);
  }
  emit(event, ...args) {
    [...(this.#events.get(event) || [])].forEach((l) => l(...args));
    return true;
  }
}`,
  },
  {
    challengeId: "js-event-emitter",
    mistake: "off does not find a listener registered with once",
    minFailing: 1,
    code: `class EventEmitter {
  #listeners = new Map();
  on(event, listener) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, []);
    this.#listeners.get(event).push(listener);
    return () => this.off(event, listener);
  }
  off(event, listener) {
    const list = this.#listeners.get(event);
    if (!list) return;
    const index = list.indexOf(listener);
    if (index !== -1) list.splice(index, 1);
  }
  once(event, listener) {
    const remove = this.on(event, (...args) => {
      remove();
      listener(...args);
    });
    return remove;
  }
  emit(event, ...args) {
    const list = this.#listeners.get(event);
    if (!list || list.length === 0) return false;
    for (const listener of [...list]) listener(...args);
    return true;
  }
}`,
  },
  // ---- bind ----------------------------------------------------------------------------------
  {
    challengeId: "js-bind",
    mistake: "uses the built-in fn.bind",
    minFailing: 1,
    code: `function bind(fn, thisArg, ...preset) {
  return fn.bind(thisArg, ...preset);
}`,
  },
  {
    challengeId: "js-bind",
    mistake: "pushes onto preset, so arguments pile up",
    minFailing: 1,
    code: `function bind(fn, thisArg, ...preset) {
  return function (...args) {
    preset.push(...args);
    return fn.apply(thisArg, preset);
  };
}`,
  },
  {
    challengeId: "js-bind",
    mistake: "puts the call's arguments before the preset ones",
    minFailing: 1,
    code: `function bind(fn, thisArg, ...preset) {
  return function (...args) {
    return fn.apply(thisArg, [...args, ...preset]);
  };
}`,
  },
  {
    challengeId: "js-bind",
    mistake: "uses the call-site this when it has one",
    minFailing: 4,
    code: `function bind(fn, thisArg, ...preset) {
  return function (...args) {
    return fn.apply(this || thisArg, [...preset, ...args]);
  };
}`,
  },
  {
    challengeId: "js-bind",
    mistake: "attaches fn to thisArg, which fails for null and numbers",
    minFailing: 1,
    code: `function bind(fn, thisArg, ...preset) {
  return function (...args) {
    const target = Object(thisArg ?? {});
    target.__fn = fn;
    const result = target.__fn(...preset, ...args);
    delete target.__fn;
    return result;
  };
}`,
  },
  // ---- groupBy -------------------------------------------------------------------------------
  {
    challengeId: "js-group-by",
    mistake: "result[key] || [] finds inherited toString",
    minFailing: 2,
    code: `function groupBy(items, keyFn) {
  const groups = {};
  for (const item of items) {
    const key = keyFn(item);
    groups[key] = groups[key] || [];
    groups[key].push(item);
  }
  return groups;
}`,
  },
  {
    challengeId: "js-group-by",
    mistake: "sorts the input in place",
    minFailing: 3,
    code: `function groupBy(items, keyFn) {
  const groups = {};
  items.sort();
  for (const item of items) {
    const key = keyFn(item);
    if (!Object.hasOwn(groups, key)) groups[key] = [];
    groups[key].push(item);
  }
  return groups;
}`,
  },
  {
    challengeId: "js-group-by",
    mistake: "keeps only the last item of each group",
    minFailing: 5,
    code: `function groupBy(items, keyFn) {
  const groups = {};
  for (const item of items) groups[keyFn(item)] = [item];
  return groups;
}`,
  },
  {
    challengeId: "js-group-by",
    mistake: "returns a Map instead of an object",
    minFailing: 5,
    code: `function groupBy(items, keyFn) {
  const groups = new Map();
  for (const item of items) {
    const key = keyFn(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return groups;
}`,
  },
  {
    challengeId: "js-group-by",
    mistake: "a normal object loses the key __proto__",
    minFailing: 1,
    code: `function groupBy(items, keyFn) {
  const groups = {};
  for (const item of items) {
    const key = keyFn(item);
    if (!Object.hasOwn(groups, key)) groups[key] = [];
    groups[key].push(item);
  }
  return groups;
}`,
  },
  // ---- deepClone -----------------------------------------------------------------------------
  {
    challengeId: "js-deep-clone",
    mistake: "JSON round trip",
    minFailing: 4,
    code: `function deepClone(value) {
  if (value === undefined || typeof value === "function") return value;
  return JSON.parse(JSON.stringify(value));
}`,
  },
  {
    challengeId: "js-deep-clone",
    mistake: "shallow copy with spread",
    minFailing: 3,
    code: `function deepClone(value) {
  if (value === null || typeof value !== "object") return value;
  return Array.isArray(value) ? [...value] : { ...value };
}`,
  },
  {
    challengeId: "js-deep-clone",
    mistake: "turns arrays and dates into plain objects",
    minFailing: 3,
    code: `function deepClone(value, seen = new Map()) {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return seen.get(value);
  const copy = {};
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[key] = deepClone(value[key], seen);
  return copy;
}`,
  },
  {
    challengeId: "js-deep-clone",
    mistake: "no circular check: recursion never ends",
    minFailing: 1,
    code: `function deepClone(value) {
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return new Date(value.getTime());
  const copy = Array.isArray(value) ? [] : {};
  for (const key of Object.keys(value)) copy[key] = deepClone(value[key]);
  return copy;
}`,
  },
  {
    challengeId: "js-deep-clone",
    mistake: "records the copy only after copying the keys",
    minFailing: 1,
    code: `function deepClone(value, seen = new Map()) {
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return new Date(value.getTime());
  if (seen.has(value)) return seen.get(value);
  seen.set(value, value);
  const copy = Array.isArray(value) ? [] : {};
  for (const key of Object.keys(value)) copy[key] = deepClone(value[key], seen);
  seen.set(value, copy);
  return copy;
}`,
  },
  // ---- chunk ---------------------------------------------------------------------------------
  {
    challengeId: "js-chunk",
    mistake: "uses splice, which empties the input",
    minFailing: 1,
    code: `function chunk(items, size) {
  if (!Number.isInteger(size) || size < 1) return [];
  const result = [];
  while (items.length) result.push(items.splice(0, size));
  return result;
}`,
  },
  {
    challengeId: "js-chunk",
    mistake: "drops the shorter last part",
    minFailing: 2,
    code: `function chunk(items, size) {
  if (!Number.isInteger(size) || size < 1) return [];
  const result = [];
  for (let i = 0; i + size <= items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}`,
  },
  {
    challengeId: "js-chunk",
    mistake: "only checks size > 0, so 1.5 makes broken parts",
    minFailing: 1,
    code: `function chunk(items, size) {
  if (!(size > 0)) return [];
  const result = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}`,
  },
  {
    challengeId: "js-chunk",
    mistake: "off by one: steps by size + 1",
    minFailing: 3,
    code: `function chunk(items, size) {
  if (!Number.isInteger(size) || size < 1) return [];
  const result = [];
  for (let i = 0; i < items.length; i += size + 1) result.push(items.slice(i, i + size));
  return result;
}`,
  },
  // ---- throttle ------------------------------------------------------------------------------
  {
    challengeId: "js-throttle",
    mistake: "also runs the last ignored call at the end (trailing)",
    minFailing: 2,
    code: `function throttle(fn, wait) {
  let waiting = false;
  let lastArgs = null;
  function throttled(...args) {
    if (waiting) {
      lastArgs = args;
      return;
    }
    waiting = true;
    fn.apply(this, args);
    setTimeout(() => {
      waiting = false;
      if (lastArgs) {
        const args2 = lastArgs;
        lastArgs = null;
        throttled.apply(this, args2);
      }
    }, wait);
  }
  return throttled;
}`,
  },
  {
    challengeId: "js-throttle",
    mistake: "restarts the timer on every call",
    minFailing: 1,
    code: `function throttle(fn, wait) {
  let timer = null;
  return function (...args) {
    if (timer === null) fn.apply(this, args);
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
    }, wait);
  };
}`,
  },
  {
    challengeId: "js-throttle",
    mistake: "uses > instead of >= with Date.now",
    minFailing: 1,
    code: `function throttle(fn, wait) {
  let last = -Infinity;
  return function (...args) {
    const now = Date.now();
    if (now - last > wait) {
      last = now;
      fn.apply(this, args);
    }
  };
}`,
  },
  {
    challengeId: "js-throttle",
    mistake: "loses this (arrow function returned)",
    minFailing: 1,
    code: `function throttle(fn, wait) {
  let waiting = false;
  return (...args) => {
    if (waiting) return;
    waiting = true;
    setTimeout(() => {
      waiting = false;
    }, wait);
    fn.apply(this, args);
  };
}`,
  },
  {
    challengeId: "js-throttle",
    mistake: "waits before the first run",
    minFailing: 5,
    code: `function throttle(fn, wait) {
  let waiting = false;
  return function (...args) {
    if (waiting) return;
    waiting = true;
    setTimeout(() => {
      waiting = false;
      fn.apply(this, args);
    }, wait);
  };
}`,
  },
  // ---- retry ---------------------------------------------------------------------------------
  {
    challengeId: "js-retry",
    mistake: "fn().then(...): breaks on a direct throw or a plain value",
    minFailing: 1,
    code: `function retry(fn, attempts, delay) {
  return new Promise((resolve, reject) => {
    function attempt(n) {
      fn(n).then(resolve, (error) => {
        if (n >= attempts) reject(error);
        else setTimeout(() => attempt(n + 1), delay);
      });
    }
    attempt(1);
  });
}`,
  },
  {
    challengeId: "js-retry",
    mistake: "waits after the last attempt too",
    minFailing: 1,
    code: `async function retry(fn, attempts, delay) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}`,
  },
  {
    challengeId: "js-retry",
    mistake: "rejects with the first error",
    minFailing: 1,
    code: `async function retry(fn, attempts, delay) {
  let firstError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      if (!firstError) firstError = error;
      if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw firstError;
}`,
  },
  {
    challengeId: "js-retry",
    mistake: "return without await inside try: never retries",
    minFailing: 4,
    code: `async function retry(fn, attempts, delay) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return fn(attempt);
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}`,
  },
  {
    challengeId: "js-retry",
    mistake: "attempts counted as retries: one try too many, no delay",
    minFailing: 3,
    code: `async function retry(fn, attempts, delay) {
  let lastError;
  for (let attempt = 0; attempt <= attempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}`,
  },
  // ---- promiseAll ----------------------------------------------------------------------------
  {
    challengeId: "js-promise-all",
    mistake: "pushes results in finishing order",
    minFailing: 2,
    code: `function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const results = [];
    if (items.length === 0) return resolve(results);
    items.forEach((item) => {
      Promise.resolve(item).then((value) => {
        results.push(value);
        if (results.length === items.length) resolve(results);
      }, reject);
    });
  });
}`,
  },
  {
    challengeId: "js-promise-all",
    mistake: "uses results.length, so it resolves early with holes",
    minFailing: 1,
    code: `function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const results = [];
    if (items.length === 0) return resolve(results);
    items.forEach((item, index) => {
      Promise.resolve(item).then((value) => {
        results[index] = value;
        if (results.length === items.length) resolve(results);
      }, reject);
    });
  });
}`,
  },
  {
    challengeId: "js-promise-all",
    mistake: "never resolves for an empty array",
    minFailing: 1,
    code: `function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const results = [];
    let finished = 0;
    items.forEach((item, index) => {
      Promise.resolve(item).then((value) => {
        results[index] = value;
        finished++;
        if (finished === items.length) resolve(results);
      }, reject);
    });
  });
}`,
  },
  {
    challengeId: "js-promise-all",
    mistake: "awaits one by one, so it waits for the slow one before rejecting",
    minFailing: 1,
    code: `async function promiseAll(items) {
  const results = [];
  for (const item of items) results.push(await item);
  return results;
}`,
  },
  {
    challengeId: "js-promise-all",
    mistake: "calls .then directly, so plain values break",
    minFailing: 3,
    code: `function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const results = new Array(items.length);
    let finished = 0;
    if (items.length === 0) return resolve(results);
    items.forEach((item, index) => {
      item.then((value) => {
        results[index] = value;
        finished++;
        if (finished === items.length) resolve(results);
      }, reject);
    });
  });
}`,
  },
  {
    challengeId: "js-promise-all",
    mistake: "wraps the built-in Promise.all",
    minFailing: 1,
    code: `function promiseAll(items) {
  return Promise.all(items);
}`,
  },
  // ---- mapLimit ------------------------------------------------------------------------------
  {
    challengeId: "js-map-limit",
    mistake: "batches with slice: each batch waits for its slowest item",
    minFailing: 1,
    code: `async function mapLimit(items, limit, fn) {
  const results = [];
  for (let start = 0; start < items.length; start += limit) {
    const batch = items.slice(start, start + limit);
    const values = await Promise.all(batch.map((item, i) => fn(item, start + i)));
    results.push(...values);
  }
  return results;
}`,
  },
  {
    challengeId: "js-map-limit",
    mistake: "ignores the limit and starts everything",
    minFailing: 1,
    code: `function mapLimit(items, limit, fn) {
  return Promise.all(items.map((item, index) => fn(item, index)));
}`,
  },
  {
    challengeId: "js-map-limit",
    mistake: "one at a time",
    minFailing: 3,
    code: `async function mapLimit(items, limit, fn) {
  const results = [];
  for (let i = 0; i < items.length; i++) results.push(await fn(items[i], i));
  return results;
}`,
  },
  {
    challengeId: "js-map-limit",
    mistake: "pushes results in finishing order",
    minFailing: 1,
    code: `async function mapLimit(items, limit, fn) {
  const results = [];
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      results.push(await fn(items[index], index));
    }
  }
  const workers = [];
  for (let i = 0; i < Math.min(limit, items.length); i++) workers.push(worker());
  await Promise.all(workers);
  return results;
}`,
  },
  // ---- jsonStorage ---------------------------------------------------------------------------
  {
    challengeId: "js-json-storage",
    mistake: "parsed || fallback replaces 0, false and empty text",
    minFailing: 2,
    code: `function jsonStorage(storage) {
  return {
    get(key, fallback) {
      try {
        return JSON.parse(storage.getItem(key)) || fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        storage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      storage.removeItem(key);
    },
  };
}`,
  },
  {
    challengeId: "js-json-storage",
    mistake: "no try/catch around JSON.parse",
    minFailing: 1,
    code: `function jsonStorage(storage) {
  return {
    get(key, fallback) {
      const raw = storage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    },
    set(key, value) {
      try {
        storage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      storage.removeItem(key);
    },
  };
}`,
  },
  {
    challengeId: "js-json-storage",
    mistake: "set lets the quota error escape",
    minFailing: 1,
    code: `function jsonStorage(storage) {
  return {
    get(key, fallback) {
      const raw = storage.getItem(key);
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      storage.setItem(key, JSON.stringify(value));
      return true;
    },
    remove(key) {
      storage.removeItem(key);
    },
  };
}`,
  },
  {
    challengeId: "js-json-storage",
    mistake: "?? fallback turns a stored null into the fallback",
    minFailing: 1,
    code: `function jsonStorage(storage) {
  return {
    get(key, fallback) {
      try {
        return JSON.parse(storage.getItem(key)) ?? fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        storage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      storage.removeItem(key);
    },
  };
}`,
  },
  {
    challengeId: "js-json-storage",
    mistake: "stores without JSON.stringify",
    minFailing: 3,
    code: `function jsonStorage(storage) {
  return {
    get(key, fallback) {
      const raw = storage.getItem(key);
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        storage.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      storage.removeItem(key);
    },
  };
}`,
  },
];
