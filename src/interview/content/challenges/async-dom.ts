import type { Challenge } from "../types";

// Challenges for the stations "Event loop", "Promises and async/await" and "DOM, events and
// storage". Written for CodeMap. Timer tests use the harness's fake `clock`, so they run at once
// and the same way every time. content.test.ts also runs the wrong answers in wrong-solutions.ts.

// A small helper the async tests share: a promise that settles after `ms` on the (fake) clock.
const WAIT = `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const failAfter = (ms, message) =>
  new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms));
`;

// A storage object with the same methods as localStorage, so tests never touch the real one.
const STORAGE = `function makeStorage(maxLength = Infinity) {
  const data = new Map();
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      const text = String(value);
      if (text.length > maxLength) throw new Error("QuotaExceededError");
      data.set(key, text);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}
`;

export const eventLoopChallenges: Challenge[] = [
  {
    id: "js-throttle",
    topic: "event-loop",
    level: "mid",
    title: { ar: "الدالة `throttle`", en: "The `throttle` function" },
    prompt: {
      ar: "اكتب الدالة `throttle(fn, wait)`. ترجع دالة جديدة: أول استدعاء يشغّل `fn` فورًا بنفس `this` والمعاملات. أي استدعاء خلال الـ `wait` milliseconds التالية يُتجاهل تمامًا، ولا يُشغَّل لاحقًا. وبعد مرور `wait` بالضبط يمكن أن تعمل مرة أخرى.\n\nالفرق عن `debounce`: الـ `debounce` تنتظر حتى يتوقف المستخدم، أما الـ `throttle` فتعمل مرة كل فترة مهما استمرت الاستدعاءات. مثال: تتبع الـ scroll أو حجم النافذة.",
      en: "Write `throttle(fn, wait)`. It returns a new function: the first call runs `fn` at once, with the same `this` and arguments. Any call during the next `wait` milliseconds is ignored completely and never runs later. Once exactly `wait` has passed, it can run again.\n\nThe difference from `debounce`: `debounce` waits until the user stops, while `throttle` runs once per period however long the calls keep coming. Example: tracking scroll or window size.",
    },
    hint: {
      ar: "تحتاج متغيرًا واحدًا خارج الدالة المرجعة يقول هل نحن في فترة انتظار. إذا لم نكن: شغّل `fn` وابدأ الفترة بـ `setTimeout` تنهيها بعد `wait`. وإذا كنا فيها: لا تفعل شيئًا. لا تبدأ المؤقت من جديد مع كل استدعاء، فهذا يحولها إلى `debounce`. واستخدم `function` عادية لتستلم `this`.",
      en: "You need one variable outside the returned function that says whether we are in a waiting period. If not: run `fn` and start the period with a `setTimeout` that ends it after `wait`. If we are: do nothing. Do not restart the timer on every call, which turns it into `debounce`. And use a regular `function` so it receives `this`.",
    },
    functionName: "throttle",
    starter: `function throttle(fn, wait) {
  // Write your solution here
}`,
    solution: `function throttle(fn, wait) {
  let waiting = false;

  return function (...args) {
    if (waiting) return;
    waiting = true;
    setTimeout(() => {
      waiting = false;
    }, wait);
    fn.apply(this, args);
  };
}`,
    tests: [
      {
        name: { ar: "أول استدعاء يعمل فورًا", en: "The first call runs at once" },
        code: `clock.install();
const seen = [];
const track = throttle((n) => seen.push(n), 100);
track(1);
return seen;`,
        expected: [1],
      },
      {
        name: { ar: "الاستدعاءات خلال الانتظار تُتجاهل ولا تعمل لاحقًا", en: "Calls during the wait are ignored and never run later" },
        code: `clock.install();
const seen = [];
const track = throttle((n) => seen.push(n), 100);
track(1);
clock.tick(50);
track(2);
clock.tick(49);
track(3);
clock.tick(200);
return seen;`,
        expected: [1],
      },
      {
        name: { ar: "بعد `wait` بالضبط تعمل مرة أخرى", en: "Exactly `wait` later it runs again" },
        code: `clock.install();
const seen = [];
const track = throttle((n) => seen.push(n), 100);
track(1);
clock.tick(100);
track(2);
return seen;`,
        expected: [1, 2],
      },
      {
        name: { ar: "مع استدعاء كل 30ms تعمل عند 0 و120 و240", en: "With a call every 30ms it runs at 0, 120 and 240" },
        code: `clock.install();
const start = Date.now();
const times = [];
const track = throttle(() => times.push(Date.now() - start), 100);
for (let t = 0; t <= 270; t += 30) {
  track();
  clock.tick(30);
}
return times;`,
        expected: [0, 120, 240],
      },
      {
        name: { ar: "تحافظ على `this` والمعاملات", en: "Keeps `this` and the arguments" },
        code: `clock.install();
const seen = [];
const panel = {
  name: "sidebar",
  onScroll: throttle(function (y) {
    seen.push((this && this.name) + ":" + y);
  }, 100),
};
panel.onScroll(40);
return seen;`,
        expected: ["sidebar:40"],
      },
      {
        name: { ar: "كل دالة لها فترة انتظار مستقلة", en: "Each throttled function has its own wait" },
        code: `clock.install();
const seen = [];
const a = throttle(() => seen.push("a"), 100);
const b = throttle(() => seen.push("b"), 100);
a();
b();
a();
return seen;`,
        expected: ["a", "b"],
      },
    ],
  },
];

export const promisesChallenges: Challenge[] = [
  {
    id: "js-retry",
    topic: "promises-async",
    level: "mid",
    title: { ar: "الدالة `retry`", en: "The `retry` function" },
    prompt: {
      ar: "اكتب الدالة `retry(fn, attempts, delay)`. تستدعي `fn(attempt)` حيث `attempt` رقم المحاولة بدءًا من `1`، وترجع promise:\n\nإذا نجحت محاولة، تنجح الـ promise بنتيجتها ولا توجد محاولات أخرى. وإذا فشلت، تنتظر `delay` milliseconds ثم تحاول مرة أخرى، بحد أقصى `attempts` محاولات في المجموع. وإذا فشلت كلها، ترفض الـ promise بخطأ آخر محاولة، بدون انتظار بعد المحاولة الأخيرة.\n\nالـ `fn` قد ترجع promise، أو قيمة عادية، أو ترمي خطأ مباشرة: كل هذه يجب أن تعمل. مثال: إعادة طلب شبكة فشل بسبب انقطاع مؤقت.",
      en: "Write `retry(fn, attempts, delay)`. It calls `fn(attempt)`, where `attempt` is the attempt number starting at `1`, and returns a promise:\n\nIf an attempt succeeds, the promise resolves with its result and no more attempts happen. If it fails, it waits `delay` milliseconds and tries again, up to `attempts` tries in total. If they all fail, the promise rejects with the last attempt's error, with no wait after the last attempt.\n\n`fn` may return a promise, return a plain value, or throw right away: all of these must work. Example: repeating a network request that failed because the connection dropped for a moment.",
    },
    hint: {
      ar: "أسهل طريقة: `async function` فيها حلقة `for` من `1` إلى `attempts`. داخل الحلقة `try { return await fn(attempt); } catch (error) { ... }`. الـ `await` داخل `try` يلتقط الرفض والخطأ المباشر معًا، ويقبل القيمة العادية. احفظ آخر خطأ، وانتظر فقط إذا بقيت محاولة: `await new Promise((r) => setTimeout(r, delay))`.",
      en: "The easiest way: an `async function` with a `for` loop from `1` to `attempts`. Inside it, `try { return await fn(attempt); } catch (error) { ... }`. An `await` inside `try` catches both a rejection and a direct throw, and accepts a plain value. Keep the last error, and wait only if another attempt is left: `await new Promise((r) => setTimeout(r, delay))`.",
    },
    functionName: "retry",
    starter: `function retry(fn, attempts, delay) {
  // Write your solution here
}`,
    solution: `async function retry(fn, attempts, delay) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  throw lastError;
}`,
    tests: [
      {
        name: { ar: "النجاح من أول محاولة", en: "Succeeds on the first attempt" },
        code: `let calls = 0;
const value = await retry(async () => {
  calls++;
  return "ok";
}, 3, 100);
return [value, calls];`,
        expected: ["ok", 1],
      },
      {
        name: { ar: "تحاول حتى تنجح", en: "Tries until it succeeds" },
        code: `clock.install();
let calls = 0;
const result = retry(async () => {
  calls++;
  if (calls < 3) throw new Error("offline");
  return "saved";
}, 5, 100).then((value) => value, (error) => "rejected: " + error.message);
await clock.tickAsync(200);
return [await result, calls];`,
        expected: ["saved", 3],
      },
      {
        name: { ar: "تنتظر `delay` بين المحاولات", en: "Waits `delay` between attempts" },
        code: `clock.install();
let calls = 0;
retry(async () => {
  calls++;
  throw new Error("offline");
}, 3, 100).catch(() => {});
await clock.flush();
const first = calls;
await clock.tickAsync(99);
const almost = calls;
await clock.tickAsync(1);
return [first, almost, calls];`,
        expected: [1, 1, 2],
      },
      {
        name: { ar: "ترفض بخطأ آخر محاولة", en: "Rejects with the last attempt's error" },
        code: `clock.install();
const outcome = retry(async (attempt) => {
  throw new Error("fail " + attempt);
}, 3, 100).then(() => "resolved", (error) => error.message);
await clock.tickAsync(500);
return await outcome;`,
        expected: "fail 3",
      },
      {
        name: { ar: "`fn` تستلم رقم المحاولة", en: "`fn` receives the attempt number" },
        code: `clock.install();
const seen = [];
retry(async (attempt) => {
  seen.push(attempt);
  throw new Error("no");
}, 3, 10).catch(() => {});
await clock.tickAsync(100);
return seen;`,
        expected: [1, 2, 3],
      },
      {
        name: { ar: "لا انتظار بعد المحاولة الأخيرة", en: "No wait after the last attempt" },
        code: `clock.install();
let settled = false;
retry(async () => {
  throw new Error("no");
}, 2, 100).catch(() => {
  settled = true;
});
await clock.tickAsync(100);
return [settled, clock.pending()];`,
        expected: [true, 0],
      },
      {
        name: { ar: "خطأ مباشر وقيمة عادية", en: "A direct throw and a plain value" },
        code: `clock.install();
const result = retry((attempt) => {
  if (attempt === 1) throw new Error("not yet");
  return "plain value";
}, 3, 50).then((value) => value, (error) => "rejected: " + error.message);
await clock.tickAsync(50);
return await result;`,
        expected: "plain value",
      },
      {
        name: { ar: "محاولة واحدة فقط عندما `attempts` يساوي 1", en: "Only one try when `attempts` is 1" },
        code: `clock.install();
let calls = 0;
const outcome = retry(async () => {
  calls++;
  throw new Error("down");
}, 1, 100).then(() => "resolved", (error) => error.message);
await clock.tickAsync(500);
return [await outcome, calls];`,
        expected: ["down", 1],
      },
    ],
  },
  {
    id: "js-promise-all",
    topic: "promises-async",
    level: "mid",
    title: { ar: "الدالة `promiseAll`", en: "The `promiseAll` function" },
    prompt: {
      ar: "اكتب الدالة `promiseAll(items)` التي تعمل مثل `Promise.all`، بدون استخدام `Promise.all` أو `Promise.allSettled` أو `Promise.any` أو `Promise.race`.\n\nترجع promise تنجح بمصفوفة النتائج بنفس ترتيب `items`، وليس بترتيب انتهائها. العناصر قد تكون promises أو قيمًا عادية. المصفوفة الفارغة تعطي `[]`. وإذا رُفضت أي promise، ترفض النتيجة فورًا بنفس السبب، بدون انتظار الباقي.",
      en: "Write `promiseAll(items)`, which works like `Promise.all`, without using `Promise.all`, `Promise.allSettled`, `Promise.any` or `Promise.race`.\n\nIt returns a promise that resolves with an array of results in the order of `items`, not the order they finished in. Items may be promises or plain values. An empty array gives `[]`. And if any promise rejects, the result rejects at once with the same reason, without waiting for the rest.",
    },
    hint: {
      ar: "أنشئ `new Promise((resolve, reject) => ...)`. لكل عنصر استخدم `Promise.resolve(item).then(...)` ليعمل مع القيم العادية، واحفظ النتيجة في `results[index]`. لا تعتمد على `results.length` لتعرف أن الكل انتهى: كتابة `results[2]` أولًا تجعل الطول `3`. استخدم عدادًا للعناصر المنتهية. ولا تنسَ حالة المصفوفة الفارغة.",
      en: "Create a `new Promise((resolve, reject) => ...)`. For each item, use `Promise.resolve(item).then(...)` so plain values work, and store the result in `results[index]`. Do not use `results.length` to know that everything finished: writing `results[2]` first makes the length `3`. Use a counter of finished items. And don't forget the empty array.",
    },
    functionName: "promiseAll",
    starter: `function promiseAll(items) {
  // Write your solution here
}`,
    solution: `function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const results = new Array(items.length);
    let finished = 0;
    if (items.length === 0) {
      resolve(results);
      return;
    }
    items.forEach((item, index) => {
      Promise.resolve(item).then((value) => {
        results[index] = value;
        finished++;
        if (finished === items.length) resolve(results);
      }, reject);
    });
  });
}`,
    tests: [
      {
        name: { ar: "النتائج بترتيب العناصر، وليس ترتيب الانتهاء", en: "Results in item order, not finishing order" },
        code: `${WAIT}clock.install();
const result = promiseAll([wait(30, "a"), wait(10, "b"), wait(20, "c")]).then(
  (values) => values,
  (error) => "rejected: " + error.message,
);
await clock.tickAsync(30);
return await result;`,
        expected: ["a", "b", "c"],
      },
      {
        name: { ar: "تقبل القيم العادية", en: "Accepts plain values" },
        code: `return await promiseAll([1, Promise.resolve(2), "three"]);`,
        expected: [1, 2, "three"],
      },
      {
        name: { ar: "المصفوفة الفارغة تعطي `[]`", en: "An empty array gives `[]`" },
        code: `return await promiseAll([]);`,
        expected: [],
      },
      {
        name: { ar: "ترفض فورًا عند أول رفض", en: "Rejects as soon as one rejects" },
        code: `${WAIT}clock.install();
let outcome = "pending";
const broken = failAfter(10, "broken");
broken.catch(() => {}); // only so a wrong answer that never looks at it does not leave a stray rejection
promiseAll([wait(100, "slow"), broken]).then(
  () => (outcome = "resolved"),
  (error) => (outcome = error.message),
);
await clock.tickAsync(10);
return outcome;`,
        expected: "broken",
      },
      {
        name: { ar: "لا تنجح قبل أن تنتهي كل العناصر", en: "Does not resolve before every item finishes" },
        code: `${WAIT}clock.install();
let early = null;
const result = promiseAll([wait(20, "a"), "b"]);
result.then((values) => (early = values), () => {});
await clock.flush();
const beforeEnd = early;
await clock.tickAsync(20);
return [beforeEnd, await result];`,
        expected: [null, ["a", "b"]],
      },
      {
        name: { ar: "لا تستخدم `Promise.all` أو `Promise.allSettled`", en: "Does not use `Promise.all` or `Promise.allSettled`" },
        code: `const saved = [Promise.all, Promise.allSettled, Promise.race, Promise.any];
Promise.all = Promise.allSettled = Promise.race = Promise.any = () => Promise.resolve(["built-in used"]);
try {
  return await promiseAll([Promise.resolve(1), 2]);
} finally {
  [Promise.all, Promise.allSettled, Promise.race, Promise.any] = saved;
}`,
        expected: [1, 2],
      },
    ],
  },
  {
    id: "js-map-limit",
    topic: "promises-async",
    level: "mid",
    title: { ar: "الدالة `mapLimit`", en: "The `mapLimit` function" },
    prompt: {
      ar: "اكتب الدالة `mapLimit(items, limit, fn)`. تستدعي `fn(item, index)` لكل عنصر، و`fn` ترجع promise. ترجع promise تنجح بمصفوفة النتائج بنفس ترتيب `items`.\n\nالشرط: لا يعمل أكثر من `limit` استدعاء في نفس الوقت. وعندما ينتهي أي استدعاء يبدأ التالي فورًا، فلا ننتظر انتهاء مجموعة كاملة. المصفوفة الفارغة تعطي `[]`. وإذا رُفض أي استدعاء، ترفض النتيجة بنفس السبب.\n\nمثال: رفع 100 صورة، لكن 3 فقط في نفس الوقت حتى لا نضغط على الخادم.",
      en: "Write `mapLimit(items, limit, fn)`. It calls `fn(item, index)` for every item, and `fn` returns a promise. It returns a promise that resolves with an array of the results in the order of `items`.\n\nThe rule: no more than `limit` calls run at the same time. When any call finishes, the next one starts at once; we do not wait for a whole batch to finish. An empty array gives `[]`. And if any call rejects, the result rejects with the same reason.\n\nExample: uploading 100 photos, but only 3 at a time so the server is not overloaded.",
    },
    hint: {
      ar: "فكّر في `limit` من العمال. كل عامل دالة `async` فيها حلقة: تأخذ رقم العنصر التالي من عداد مشترك `next++`، وتنتظر `fn`، وتحفظ النتيجة في `results[index]`، ثم تكرر حتى تنتهي العناصر. شغّل `Math.min(limit, items.length)` عاملًا وانتظرهم كلهم. التقسيم إلى مجموعات بـ `slice` أبطأ: المجموعة تنتظر أبطأ عنصر فيها.",
      en: "Think of `limit` workers. Each worker is an `async` function with a loop: it takes the next item's index from a shared counter, `next++`, awaits `fn`, stores the result in `results[index]`, and repeats until the items run out. Start `Math.min(limit, items.length)` workers and wait for all of them. Splitting into batches with `slice` is slower: each batch waits for its slowest item.",
    },
    functionName: "mapLimit",
    starter: `function mapLimit(items, limit, fn) {
  // Write your solution here
}`,
    solution: `async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;

  async function worker() {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index], index);
    }
  }

  const workers = [];
  for (let i = 0; i < Math.min(limit, items.length); i++) workers.push(worker());
  await Promise.all(workers);
  return results;
}`,
    tests: [
      {
        name: { ar: "النتائج بترتيب العناصر", en: "Results in item order" },
        code: `${WAIT}clock.install();
const result = mapLimit([30, 10, 20], 2, (ms) => wait(ms, ms * 2)).then(
  (values) => values,
  (error) => "rejected: " + error.message,
);
await clock.tickAsync(100);
return await result;`,
        expected: [60, 20, 40],
      },
      {
        name: { ar: "لا يزيد عن `limit` في نفس الوقت، ويصل إليه", en: "Never more than `limit` at once, and reaches it" },
        code: `${WAIT}clock.install();
let active = 0;
let most = 0;
const result = mapLimit([10, 20, 10, 30, 10, 20], 2, async (ms) => {
  active++;
  most = Math.max(most, active);
  await wait(ms);
  active--;
  return ms;
}).catch((error) => "rejected: " + error.message);
await clock.tickAsync(200);
await result;
return most;`,
        expected: 2,
      },
      {
        name: { ar: "يبدأ التالي فور انتهاء أي استدعاء", en: "Starts the next one as soon as any call finishes" },
        code: `${WAIT}clock.install();
let done = false;
mapLimit([50, 10, 10, 10], 2, (ms) => wait(ms, ms)).then(
  () => (done = true),
  () => {},
);
await clock.tickAsync(50);
return done;`,
        expected: true,
      },
      {
        name: { ar: "`fn` تستلم العنصر ورقمه", en: "`fn` receives the item and its index" },
        code: `return await mapLimit(["a", "b", "c"], 2, async (item, index) => item + index);`,
        expected: ["a0", "b1", "c2"],
      },
      {
        name: { ar: "المصفوفة الفارغة تعطي `[]`", en: "An empty array gives `[]`" },
        code: `let calls = 0;
const result = await mapLimit([], 3, async () => calls++);
return [result, calls];`,
        expected: [[], 0],
      },
      {
        name: { ar: "ترفض إذا رُفض استدعاء", en: "Rejects if a call rejects" },
        code: `${WAIT}clock.install();
const outcome = mapLimit([1, 2, 3], 2, async (n) => {
  await wait(10);
  if (n === 2) throw new Error("upload " + n + " failed");
  return n;
}).then(() => "resolved", (error) => error.message);
await clock.tickAsync(100);
return await outcome;`,
        expected: "upload 2 failed",
      },
      {
        name: { ar: "`limit` أكبر من عدد العناصر", en: "`limit` bigger than the number of items" },
        code: `${WAIT}clock.install();
let started = 0;
const result = mapLimit([10, 10, 10], 10, async (ms) => {
  started++;
  await wait(ms);
  return ms;
}).catch((error) => "rejected: " + error.message);
await clock.flush();
const atStart = started;
await clock.tickAsync(10);
return [atStart, await result];`,
        expected: [3, [10, 10, 10]],
      },
    ],
  },
];

export const domChallenges: Challenge[] = [
  {
    id: "js-json-storage",
    topic: "dom-events",
    level: "junior",
    title: { ar: "الدالة `jsonStorage`", en: "The `jsonStorage` function" },
    prompt: {
      ar: "الـ `localStorage` يحفظ نصوصًا فقط. اكتب الدالة `jsonStorage(storage)`، وتستلم كائنًا له نفس methods الـ `localStorage`: `getItem` و`setItem` و`removeItem`. ترجع كائنًا فيه:\n\n`get(key, fallback)`: ترجع القيمة المحفوظة بعد تحويلها من JSON. إذا لم يكن المفتاح موجودًا، أو كان النص المحفوظ ليس JSON صالحًا، ترجع `fallback`. والقيم مثل `0` و`false` و`\"\"` و`null` ترجع كما هي.\n\n`set(key, value)`: تحفظ القيمة كـ JSON وترجع `true`. إذا رمى `setItem` خطأ، مثلًا لأن المساحة امتلأت، ترجع `false` بدون أن ترمي الخطأ.\n\n`remove(key)`: تحذف المفتاح.\n\nاستخدم الكائن `storage` الذي تستلمه فقط، وليس `localStorage` مباشرة.",
      en: "`localStorage` only stores strings. Write `jsonStorage(storage)`. It receives an object with the same methods as `localStorage`: `getItem`, `setItem` and `removeItem`. It returns an object with:\n\n`get(key, fallback)`: returns the stored value, parsed from JSON. If the key is missing, or the stored text is not valid JSON, it returns `fallback`. Values like `0`, `false`, `\"\"` and `null` come back as they are.\n\n`set(key, value)`: stores the value as JSON and returns `true`. If `setItem` throws, for example because storage is full, it returns `false` without throwing.\n\n`remove(key)`: deletes the key.\n\nUse only the `storage` object you receive, not `localStorage` directly.",
    },
    hint: {
      ar: "`getItem` ترجع `null` عندما يكون المفتاح غير موجود، وهذا مختلف عن النص `\"null\"` المحفوظ. افحص `raw === null` أولًا، ثم ضع `JSON.parse` داخل `try/catch`. لا تكتب `return parsed || fallback`، لأنها تستبدل `0` و`false` و`\"\"`. وفي `set` ضع `setItem` داخل `try/catch`.",
      en: "`getItem` returns `null` when the key is missing, which is different from a stored text `\"null\"`. Check `raw === null` first, then put `JSON.parse` inside `try/catch`. Do not write `return parsed || fallback`, because it replaces `0`, `false` and `\"\"`. And in `set`, put `setItem` inside `try/catch`.",
    },
    functionName: "jsonStorage",
    starter: `function jsonStorage(storage) {
  // Write your solution here
}`,
    solution: `function jsonStorage(storage) {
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
    tests: [
      {
        name: { ar: "تحفظ كائنًا وترجعه", en: "Stores an object and gives it back" },
        code: `${STORAGE}const storage = makeStorage();
const prefs = jsonStorage(storage);
prefs.set("user", { name: "Sara", tags: ["admin"] });
return [typeof storage.data.get("user"), prefs.get("user")];`,
        expected: ["string", { name: "Sara", tags: ["admin"] }],
      },
      {
        name: { ar: "المفتاح غير الموجود يرجع `fallback`", en: "A missing key returns `fallback`" },
        code: `${STORAGE}const prefs = jsonStorage(makeStorage());
return [prefs.get("theme", "light"), prefs.get("theme") === undefined];`,
        expected: ["light", true],
      },
      {
        name: { ar: "القيم `0` و`false` و`\"\"` ترجع كما هي", en: "`0`, `false` and `\"\"` come back as they are" },
        code: `${STORAGE}const prefs = jsonStorage(makeStorage());
prefs.set("count", 0);
prefs.set("muted", false);
prefs.set("note", "");
return [prefs.get("count", 5), prefs.get("muted", true), prefs.get("note", "x")];`,
        expected: [0, false, ""],
      },
      {
        name: { ar: "الـ `null` المحفوظة ترجع `null`", en: "A stored `null` comes back as `null`" },
        code: `${STORAGE}const prefs = jsonStorage(makeStorage());
prefs.set("draft", null);
return prefs.get("draft", "empty");`,
        expected: null,
      },
      {
        name: { ar: "النص غير الصالح يرجع `fallback` بدون خطأ", en: "Invalid text returns `fallback` without an error" },
        code: `${STORAGE}const storage = makeStorage();
storage.setItem("cart", "{broken");
return jsonStorage(storage).get("cart", []);`,
        expected: [],
      },
      {
        name: { ar: "`set` ترجع `false` عندما تمتلئ المساحة", en: "`set` returns `false` when storage is full" },
        code: `${STORAGE}const prefs = jsonStorage(makeStorage(10));
const small = prefs.set("a", 1);
const big = prefs.set("b", "a very long text");
return [small, big, prefs.get("b", "none")];`,
        expected: [true, false, "none"],
      },
      {
        name: { ar: "`remove` تحذف المفتاح", en: "`remove` deletes the key" },
        code: `${STORAGE}const storage = makeStorage();
const prefs = jsonStorage(storage);
prefs.set("token", "abc");
prefs.remove("token");
return [prefs.get("token", "gone"), storage.data.size];`,
        expected: ["gone", 0],
      },
      {
        name: { ar: "كل storage مستقل", en: "Each storage is separate" },
        code: `${STORAGE}const one = jsonStorage(makeStorage());
const two = jsonStorage(makeStorage());
one.set("lang", "ar");
return [one.get("lang"), two.get("lang", "none")];`,
        expected: ["ar", "none"],
      },
    ],
  },
];
