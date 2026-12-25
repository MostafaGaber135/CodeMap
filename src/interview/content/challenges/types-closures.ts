import type { Challenge } from "../types";

// Challenges for the stations "Types and comparison" and "Scope and closures". Written for
// CodeMap. content.test.ts runs each solution against its tests, checks that the starter fails,
// and runs the common wrong answers in wrong-solutions.ts, which must fail too.

export const typesChallenges: Challenge[] = [
  {
    id: "js-type-of",
    topic: "types-equality",
    level: "junior",
    title: { ar: "الدالة `typeOf`", en: "The `typeOf` function" },
    prompt: {
      ar: "اكتب الدالة `typeOf(value)`. ترجع اسم نوع القيمة بشكل أدق من `typeof`:\n\n`\"null\"` للقيمة `null`، و`\"array\"` للمصفوفات، و`\"date\"` و`\"regexp\"` و`\"map\"` و`\"set\"` لهذه الكائنات. وأي كائن آخر، مثل `{}` أو نسخة من class، يعطي `\"object\"`. والقيم البسيطة والدوال تعطي نفس نتيجة `typeof`.\n\nدالة مثل هذه مفيدة عند تسجيل الأخطاء، أو عند التحقق من بيانات قادمة من API.",
      en: "Write `typeOf(value)`. It returns the type of a value more precisely than `typeof`:\n\n`\"null\"` for `null`, `\"array\"` for arrays, and `\"date\"`, `\"regexp\"`, `\"map\"` and `\"set\"` for those objects. Any other object, such as `{}` or a class instance, gives `\"object\"`. Primitives and functions give the same result as `typeof`.\n\nA function like this is handy when logging errors, or when checking data that came from an API.",
    },
    hint: {
      ar: "ابدأ بالحالات التي يخطئ فيها `typeof`: `null` أولًا، ثم المصفوفة بـ `Array.isArray`. للتاريخ والـ regexp والـ Map والـ Set يكفي `instanceof`. بعد ذلك يصبح `typeof` صحيحًا لكل ما بقي، حتى الدوال الـ `async` والـ classes.",
      en: "Start with the cases `typeof` gets wrong: `null` first, then arrays with `Array.isArray`. For dates, regexps, Maps and Sets, `instanceof` is enough. After that, `typeof` is right for everything left, even `async` functions and classes.",
    },
    functionName: "typeOf",
    starter: `function typeOf(value) {
  // Write your solution here
}`,
    solution: `function typeOf(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (value instanceof Date) return "date";
  if (value instanceof RegExp) return "regexp";
  if (value instanceof Map) return "map";
  if (value instanceof Set) return "set";
  return typeof value;
}`,
    tests: [
      {
        name: { ar: "القيم البسيطة", en: "Primitive values" },
        code: `return [typeOf("hi"), typeOf(42), typeOf(true), typeOf(undefined), typeOf(10n), typeOf(Symbol("s"))];`,
        expected: ["string", "number", "boolean", "undefined", "bigint", "symbol"],
      },
      {
        name: { ar: "`null` ليست كائنًا", en: "`null` is not an object" },
        code: `return typeOf(null);`,
        expected: "null",
      },
      {
        name: { ar: "المصفوفات", en: "Arrays" },
        code: `return [typeOf([]), typeOf([1, 2])];`,
        expected: ["array", "array"],
      },
      {
        name: { ar: "الكائنات العادية ونسخ الـ classes", en: "Plain objects and class instances" },
        code: `class User {}
return [typeOf({}), typeOf(new User()), typeOf(Object.create(null))];`,
        expected: ["object", "object", "object"],
      },
      {
        name: { ar: "كل أنواع الدوال", en: "Every kind of function" },
        code: `return [typeOf(() => {}), typeOf(class {}), typeOf(async function () {})];`,
        expected: ["function", "function", "function"],
      },
      {
        name: { ar: "التاريخ والـ regexp", en: "Dates and regexps" },
        code: `return [typeOf(new Date()), typeOf(/a+/)];`,
        expected: ["date", "regexp"],
      },
      {
        name: { ar: "الـ Map والـ Set", en: "Map and Set" },
        code: `return [typeOf(new Map()), typeOf(new Set())];`,
        expected: ["map", "set"],
      },
      {
        name: { ar: "`NaN` نوعه `number`", en: "`NaN` is a `number`" },
        code: `return typeOf(NaN);`,
        expected: "number",
      },
    ],
  },
];

export const closuresChallenges: Challenge[] = [
  {
    id: "js-memoize",
    topic: "closures",
    level: "junior",
    title: { ar: "الدالة `memoize`", en: "The `memoize` function" },
    prompt: {
      ar: "اكتب الدالة `memoize(fn)`. ترجع دالة جديدة تعطي نفس نتيجة `fn`، لكنها تحفظ النتيجة لكل مجموعة معاملات. إذا استُدعيت بنفس المعاملات مرة أخرى ترجع النتيجة المحفوظة بدون تشغيل `fn`.\n\nالمعاملات أرقام أو نصوص أو `boolean`، وقد تكون أكثر من معامل. و`f(1)` و`f(\"1\")` استدعاءان مختلفان. والنتيجة المحفوظة قد تكون `0` أو `false` أو `undefined`، ويجب أن تُحفظ أيضًا.",
      en: "Write `memoize(fn)`. It returns a new function that gives the same result as `fn`, but saves the result for each set of arguments. When it is called again with the same arguments, it returns the saved result without running `fn`.\n\nArguments are numbers, strings or booleans, and there may be more than one. `f(1)` and `f(\"1\")` are different calls. A saved result may be `0`, `false` or `undefined`, and must be saved too.",
    },
    hint: {
      ar: "تحتاج cache داخل `memoize`، خارج الدالة التي ترجعها، حتى يكون لكل دالة memoized الـ cache الخاص بها. المفتاح يجب أن يمثل كل المعاملات ويفرّق بين `1` و`\"1\"`؛ `JSON.stringify(args)` يفعل ذلك. ولا تسأل «هل القيمة المحفوظة truthy؟»، بل «هل المفتاح موجود؟»، مثلًا بـ `Map` و`has`.",
      en: "You need a cache inside `memoize`, outside the function it returns, so each memoized function has its own. The key must represent all the arguments and tell `1` from `\"1\"`; `JSON.stringify(args)` does that. And do not ask \"is the saved value truthy?\", ask \"does the key exist?\", for example with a `Map` and `has`.",
    },
    functionName: "memoize",
    starter: `function memoize(fn) {
  // Write your solution here
}`,
    solution: `function memoize(fn) {
  const cache = new Map();

  return function (...args) {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key);
  };
}`,
    tests: [
      {
        name: { ar: "ترجع نتيجة `fn`", en: "Returns the result of `fn`" },
        code: `const square = memoize((n) => n * n);
return [square(3), square(4)];`,
        expected: [9, 16],
      },
      {
        name: { ar: "نفس المعاملات: `fn` تعمل مرة واحدة", en: "Same arguments: `fn` runs once" },
        code: `let calls = 0;
const double = memoize((n) => {
  calls += 1;
  return n * 2;
});
double(2);
double(2);
double(2);
return calls;`,
        expected: 1,
      },
      {
        name: { ar: "كل المعاملات جزء من المفتاح", en: "Every argument is part of the key" },
        code: `let calls = 0;
const add = memoize((a, b) => {
  calls += 1;
  return a + b;
});
return [add(1, 2), add(1, 5), add(1, 2), calls];`,
        expected: [3, 6, 3, 2],
      },
      {
        name: { ar: "`1` و`\"1\"` استدعاءان مختلفان", en: "`1` and `\"1\"` are different calls" },
        code: `const kind = memoize((x) => typeof x);
return [kind(1), kind("1")];`,
        expected: ["number", "string"],
      },
      {
        name: { ar: "تحفظ النتائج الـ falsy أيضًا", en: "Saves falsy results too" },
        code: `let zeroCalls = 0;
let undefinedCalls = 0;
const zero = memoize(() => {
  zeroCalls += 1;
  return 0;
});
const nothing = memoize(() => {
  undefinedCalls += 1;
});
zero();
zero();
nothing();
nothing();
return [zeroCalls, undefinedCalls];`,
        expected: [1, 1],
      },
      {
        name: { ar: "لكل دالة memoized الـ cache الخاص بها", en: "Each memoized function has its own cache" },
        code: `const plusOne = memoize((x) => x + 1);
const plusTwo = memoize((x) => x + 2);
return [plusOne(1), plusTwo(1)];`,
        expected: [2, 3],
      },
    ],
  },
  {
    id: "js-debounce",
    topic: "closures",
    level: "mid",
    title: { ar: "الدالة `debounce`", en: "The `debounce` function" },
    prompt: {
      ar: "اكتب الدالة `debounce(fn, wait)`. ترجع دالة جديدة، وكل استدعاء لها يبدأ الانتظار من جديد. لا تعمل `fn` إلا بعد مرور `wait` ملي ثانية بدون أي استدعاء جديد، وتعمل مرة واحدة فقط، بمعاملات آخر استدعاء وبنفس `this`.\n\nوأضف إلى الدالة المرجعة method اسمها `cancel()` تلغي التشغيل المنتظر.\n\nمثال عملي: البحث أثناء الكتابة. لا نريد طلبًا مع كل حرف، بل طلبًا واحدًا عندما يتوقف المستخدم عن الكتابة.",
      en: "Write `debounce(fn, wait)`. It returns a new function, and every call to it restarts the wait. `fn` runs only once `wait` milliseconds pass with no new call, and it runs once, with the arguments of the last call and the same `this`.\n\nAlso add a `cancel()` method to the returned function that cancels the pending run.\n\nA real example: search as you type. We do not want a request on every keystroke, just one when the user stops typing.",
    },
    hint: {
      ar: "احفظ id الـ timer في متغير داخل `debounce`. في كل استدعاء: ألغِ الـ timer السابق بـ `clearTimeout`، ثم ابدأ واحدًا جديدًا يشغّل `fn` بالمعاملات الحالية. استخدم دالة عادية وليس arrow function للدالة المرجعة حتى تستلم `this`، ثم مرره بـ `fn.apply(this, args)`. و`cancel` تحتاج نفس الـ timer.",
      en: "Keep the timer id in a variable inside `debounce`. On every call: clear the previous timer with `clearTimeout`, then start a new one that runs `fn` with the current arguments. Use a regular function, not an arrow function, for the returned function so it receives `this`, then pass it on with `fn.apply(this, args)`. `cancel` needs the same timer.",
    },
    functionName: "debounce",
    starter: `function debounce(fn, wait) {
  // Write your solution here
}`,
    solution: `function debounce(fn, wait) {
  let timer = null;

  function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn.apply(this, args);
    }, wait);
  }

  debounced.cancel = function () {
    clearTimeout(timer);
    timer = null;
  };

  return debounced;
}`,
    tests: [
      {
        name: { ar: "لا تعمل فورًا، بل بعد `wait`", en: "Does not run at once, only after `wait`" },
        code: `clock.install();
let calls = 0;
const save = debounce(() => calls++, 100);
save();
const atOnce = calls;
clock.tick(99);
const almost = calls;
clock.tick(1);
return [atOnce, almost, calls];`,
        expected: [0, 0, 1],
      },
      {
        name: { ar: "كل استدعاء يبدأ الانتظار من جديد", en: "Every call restarts the wait" },
        code: `clock.install();
let calls = 0;
const save = debounce(() => calls++, 100);
save();
clock.tick(50);
save();
clock.tick(50);
save();
clock.tick(99);
const beforeEnd = calls;
clock.tick(1);
return [beforeEnd, calls];`,
        expected: [0, 1],
      },
      {
        name: { ar: "تستخدم معاملات آخر استدعاء", en: "Uses the arguments of the last call" },
        code: `clock.install();
const seen = [];
const search = debounce((text) => seen.push(text), 100);
search("r");
search("re");
search("react");
clock.tick(100);
return seen;`,
        expected: ["react"],
      },
      {
        name: { ar: "دفعتان منفصلتان تعملان مرتين", en: "Two separate bursts run twice" },
        code: `clock.install();
const seen = [];
const save = debounce((n) => seen.push(n), 100);
save(1);
clock.tick(100);
save(2);
clock.tick(100);
return seen;`,
        expected: [1, 2],
      },
      {
        name: { ar: "تحافظ على `this`", en: "Keeps `this`" },
        code: `clock.install();
const seen = [];
const user = {
  name: "Sara",
  save: debounce(function () {
    seen.push(this && this.name);
  }, 50),
};
user.save();
clock.tick(50);
return seen;`,
        expected: ["Sara"],
      },
      {
        name: { ar: "`cancel` يلغي التشغيل المنتظر فقط", en: "`cancel` cancels only the pending run" },
        code: `clock.install();
let calls = 0;
const save = debounce(() => calls++, 100);
save();
save.cancel();
clock.tick(200);
const afterCancel = calls;
save();
clock.tick(100);
return [afterCancel, calls];`,
        expected: [0, 1],
      },
      {
        name: { ar: "دالتان مستقلتان لا تشتركان في الـ timer", en: "Two debounced functions do not share a timer" },
        code: `clock.install();
let a = 0;
let b = 0;
const saveA = debounce(() => a++, 100);
const saveB = debounce(() => b++, 100);
saveA();
saveB();
clock.tick(100);
return [a, b];`,
        expected: [1, 1],
      },
    ],
  },
];
