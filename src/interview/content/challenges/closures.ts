import type { Challenge } from "../types";

export const closuresChallenges: Challenge[] = [
  {
    id: "js-once",
    topic: "closures",
    level: "junior",
    title: { ar: "الدالة `once`", en: "The `once` function" },
    prompt: {
      ar: "اكتب الدالة `once(fn)`. ترجع دالة جديدة: أول استدعاء لها يشغّل `fn` بنفس المعاملات ويرجع نتيجتها. أي استدعاء بعد ذلك لا يشغّل `fn` مرة أخرى، ويرجع نتيجة أول مرة.\n\nهذا سؤال closures شائع: الدالة الجديدة تتذكر هل عملت من قبل، وماذا كانت النتيجة.",
      en: "Write `once(fn)`. It returns a new function. The first call runs `fn` with the same arguments and returns its result. Every later call does not run `fn` again, and returns the result of the first call.\n\nThis is a classic closures question: the new function remembers whether it already ran, and what it returned.",
    },
    hint: {
      ar: "تحتاج متغيرين داخل `once` وخارج الدالة التي ترجعها: واحد يتذكر هل عملت `fn` من قبل، وواحد يحفظ النتيجة. لا تعتمد على النتيجة نفسها لتعرف هل عملت، فقد تكون `undefined` أو `0`. وانتبه إلى `this`: الدالة العادية تستلمه، أما arrow function فلا.",
      en: "You need two variables inside `once`, outside the function it returns: one remembers whether `fn` already ran, one keeps the result. Do not use the result itself to decide, because it can be `undefined` or `0`. And watch `this`: a regular function receives it, an arrow function does not.",
    },
    functionName: "once",
    starter: `function once(fn) {
  // Write your solution here
}`,
    solution: `function once(fn) {
  let called = false;
  let result;

  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}`,
    tests: [
      {
        name: { ar: "ترجع نتيجة أول استدعاء", en: "Returns the result of the first call" },
        code: "const add = once((a, b) => a + b);\nreturn add(2, 3);",
        expected: 5,
      },
      {
        name: { ar: "لا تشغّل `fn` أكثر من مرة", en: "Runs `fn` only once" },
        code: 'let calls = 0;\nconst f = once(() => {\n  calls += 1;\n  return "done";\n});\nf();\nf();\nf();\nreturn calls;',
        expected: 1,
      },
      {
        name: {
          ar: "بعد أول مرة ترجع نفس النتيجة وتتجاهل المعاملات الجديدة",
          en: "Later calls return the first result and ignore new arguments",
        },
        code: "const add = once((a, b) => a + b);\nconst first = add(1, 1);\nreturn [first, add(10, 10), add(5, 5)];",
        expected: [2, 2, 2],
      },
      {
        name: { ar: "تمرر كل المعاملات إلى `fn`", en: "Passes every argument to `fn`" },
        code: "const list = once((a, b, c) => [a, b, c]);\nreturn list(1, 2, 3);",
        expected: [1, 2, 3],
      },
      {
        name: {
          ar: "لا تشغّل `fn` مرة ثانية حتى لو كانت نتيجتها `undefined`",
          en: "Does not run `fn` again even when it returns `undefined`",
        },
        code: "let calls = 0;\nconst f = once(() => {\n  calls += 1;\n});\nf();\nf();\nreturn [f() === undefined, calls];",
        expected: [true, 1],
      },
      {
        name: {
          ar: "تحفظ النتيجة حتى لو كانت `0` أو `false`",
          en: "Keeps the result even when it is `0` or `false`",
        },
        code: "let calls = 0;\nconst zero = once(() => {\n  calls += 1;\n  return 0;\n});\nconst no = once(() => {\n  calls += 1;\n  return false;\n});\nreturn [zero(), zero(), no(), no(), calls];",
        expected: [0, 0, false, false, 2],
      },
      {
        name: { ar: "تمرر قيمة `this` الصحيحة إلى `fn`", en: "Passes the right `this` to `fn`" },
        code: "const counter = {\n  n: 41,\n  next: once(function () {\n    return this.n + 1;\n  }),\n};\nreturn counter.next();",
        expected: 42,
      },
      {
        name: { ar: "تعمل مع `call` أيضًا", en: "Works with `call` too" },
        code: 'const label = once(function (suffix) {\n  return this.name + suffix;\n});\nreturn label.call({ name: "Sara" }, "!");',
        expected: "Sara!",
      },
      {
        name: {
          ar: "كل دالة من `once` مستقلة عن غيرها",
          en: "Each function from `once` is independent",
        },
        code: 'const a = once(() => "a");\nconst b = once(() => "b");\nreturn [a(), b(), a(), b()];',
        expected: ["a", "b", "a", "b"],
      },
    ],
  },
  {
    id: "js-memoize",
    topic: "closures",
    level: "junior",
    title: { ar: "الدالة `memoize`", en: "The `memoize` function" },
    prompt: {
      ar: "اكتب الدالة `memoize(fn)`. ترجع دالة جديدة تعطي نفس نتيجة `fn`، لكنها تحفظ النتيجة لكل مجموعة معاملات. إذا استُدعيت بنفس المعاملات مرة أخرى ترجع النتيجة المحفوظة بدون تشغيل `fn`.\n\nالمعاملات أرقام (ومنها `NaN` و`Infinity`) أو نصوص أو `boolean` أو `null`، وقد تكون أكثر من معامل. و`f(1)` و`f(\"1\")` استدعاءان مختلفان. والنتيجة المحفوظة قد تكون `0` أو `false` أو `undefined`، ويجب أن تُحفظ أيضًا.",
      en: "Write `memoize(fn)`. It returns a new function that gives the same result as `fn`, but saves the result for each set of arguments. When it is called again with the same arguments, it returns the saved result without running `fn`.\n\nArguments are numbers (including `NaN` and `Infinity`), strings, booleans or `null`, and there may be more than one. `f(1)` and `f(\"1\")` are different calls. A saved result may be `0`, `false` or `undefined`, and must be saved too.",
    },
    hint: {
      ar: "تحتاج cache داخل `memoize`، خارج الدالة التي ترجعها، حتى يكون لكل دالة memoized الـ cache الخاص بها. المفتاح يجب أن يمثل كل المعاملات. `JSON.stringify(args)` يفرّق بين `1` و`\"1\"`، لكنه يكتب `NaN` و`Infinity` و`null` كلها `null`؛ لذلك حوّل كل معامل أولًا إلى نوعه ونصه، مثل `typeof arg + \":\" + arg`، ثم استخدم `JSON.stringify` على المصفوفة الناتجة. ولا تسأل «هل القيمة المحفوظة truthy؟»، بل «هل المفتاح موجود؟»، مثلًا بـ `Map` و`has`.",
      en: "You need a cache inside `memoize`, outside the function it returns, so each memoized function has its own. The key must represent all the arguments. `JSON.stringify(args)` tells `1` from `\"1\"`, but it writes `NaN`, `Infinity` and `null` all as `null`; so first turn each argument into its type and text, like `typeof arg + \":\" + arg`, and then use `JSON.stringify` on that array. And do not ask \"is the saved value truthy?\", ask \"does the key exist?\", for example with a `Map` and `has`.",
    },
    functionName: "memoize",
    starter: `function memoize(fn) {
  // Write your solution here
}`,
    solution: `function memoize(fn) {
  const cache = new Map();

  return function (...args) {
    const key = JSON.stringify(args.map((arg) => typeof arg + ":" + arg));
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
        name: { ar: "`NaN` و`Infinity` و`null` استدعاءات مختلفة", en: "`NaN`, `Infinity` and `null` are different calls" },
        code: `let calls = 0;
const show = memoize((x) => {
  calls += 1;
  return String(x);
});
return [show(NaN), show(Infinity), show(null), show(NaN), calls];`,
        expected: ["NaN", "Infinity", "null", "NaN", 3],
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
