import type { Challenge } from "../types";

// The first two challenges, from step 2. Written for CodeMap. content.test.ts runs each `solution` against its tests, checks that the
// `starter` fails them, and runs a list of common wrong answers (wrong-solutions.ts) that must
// each fail at least one test, so a half-right answer never looks finished.

const first: Challenge[] = [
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
    id: "js-deep-equal",
    topic: "types-equality",
    level: "mid",
    title: { ar: "الدالة `deepEqual`", en: "The `deepEqual` function" },
    prompt: {
      ar: "اكتب الدالة `deepEqual(a, b)`. ترجع `true` إذا كانت القيمتان متساويتين في المحتوى:\n\nالأرقام والنصوص والقيم البسيطة تُقارن بـ `===`. المصفوفات تُقارن عنصرًا بعنصر وبنفس الترتيب. الكائنات العادية يجب أن تملك نفس المفاتيح بنفس القيم، وترتيب المفاتيح لا يهم. المفتاح الموجود يُحسب حتى لو كانت قيمته `undefined`. لا تحتاج لدعم `Date` أو `Map` أو `Set`.",
      en: "Write `deepEqual(a, b)`. It returns `true` when the two values have the same content:\n\nNumbers, strings and other simple values are compared with `===`. Arrays are compared item by item, in order. Plain objects must have the same keys with equal values, in any order. A key counts even when its value is `undefined`. You do not need to support `Date`, `Map` or `Set`.",
    },
    hint: {
      ar: "ابدأ بـ `a === b`. إذا لم تكونا كائنين (وانتبه أن `typeof null` هو `\"object\"`) فهما مختلفتان. بعدها: هل إحداهما مصفوفة والأخرى لا؟ ثم قارن عدد المفاتيح، ثم كل مفتاح باستدعاء `deepEqual` نفسها. `JSON.stringify` يبدو حلًا سريعًا، لكنه يتأثر بترتيب المفاتيح ويُسقط قيم `undefined`.",
      en: "Start with `a === b`. If they are not both objects (and remember `typeof null` is `\"object\"`), they are different. Then: is one an array and the other not? Then compare the number of keys, then each key by calling `deepEqual` itself. `JSON.stringify` looks like a quick fix, but it depends on key order and drops `undefined` values.",
    },
    functionName: "deepEqual",
    starter: `function deepEqual(a, b) {
  // Write your solution here
}`,
    solution: `function deepEqual(a, b) {
  if (a === b) return true;

  const bothObjects =
    typeof a === "object" && a !== null && typeof b === "object" && b !== null;
  if (!bothObjects) return false;

  if (Array.isArray(a) !== Array.isArray(b)) return false;

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;

  return keysA.every((key) => Object.hasOwn(b, key) && deepEqual(a[key], b[key]));
}`,
    tests: [
      {
        name: { ar: "القيم البسيطة المتساوية", en: "Equal simple values" },
        code: 'return [deepEqual(1, 1), deepEqual("a", "a"), deepEqual(true, true), deepEqual(null, null), deepEqual(undefined, undefined)];',
        expected: [true, true, true, true, true],
      },
      {
        name: {
          ar: "الأنواع المختلفة لا تتساوى أبدًا",
          en: "Different types are never equal",
        },
        code: 'return [deepEqual(1, "1"), deepEqual(0, false), deepEqual(null, undefined), deepEqual("", 0), deepEqual([undefined], [null]), deepEqual([null], [null])];',
        expected: [false, false, false, false, false, true],
      },
      {
        name: {
          ar: "كائنات ومصفوفات متداخلة: متساوية ومختلفة",
          en: "Nested objects and arrays: equal and different",
        },
        code: 'return [\n  deepEqual({ a: [1, { b: 2 }], c: "x" }, { a: [1, { b: 2 }], c: "x" }),\n  deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 3 }] }),\n];',
        expected: [true, false],
      },
      {
        name: { ar: "ترتيب مفاتيح الكائن لا يهم", en: "Object key order does not matter" },
        code: "return deepEqual({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 });",
        expected: true,
      },
      {
        name: {
          ar: "ترتيب عناصر المصفوفة وطولها مهمّان",
          en: "Array order and length matter",
        },
        code: "return [deepEqual([1, 2], [1, 2]), deepEqual([1, 2], [2, 1]), deepEqual([1, 2], [1, 2, 3]), deepEqual([1, 2, 3], [1, 2])];",
        expected: [true, false, false, false],
      },
      {
        name: {
          ar: "مفتاح زائد في أي طرف يجعلهما مختلفين",
          en: "An extra key on either side makes them different",
        },
        code: "return [deepEqual({ a: 1, b: 2 }, { a: 1, b: 2 }), deepEqual({ a: 1 }, { a: 1, b: 2 }), deepEqual({ a: 1, b: 2 }, { a: 1 })];",
        expected: [true, false, false],
      },
      {
        name: {
          ar: "المفتاح يُحسب حتى لو كانت قيمته `undefined`",
          en: "A key counts even when its value is `undefined`",
        },
        code: "return [deepEqual({ a: undefined }, { a: undefined }), deepEqual({ a: undefined }, {}), deepEqual({ a: undefined }, { b: undefined })];",
        expected: [true, false, false],
      },
      {
        name: { ar: "`null` لا يساوي كائنًا فارغًا", en: "`null` is not an empty object" },
        code: "return [deepEqual({ a: null }, { a: null }), deepEqual(null, {}), deepEqual({}, null), deepEqual({ a: null }, { a: {} })];",
        expected: [true, false, false, false],
      },
      {
        name: {
          ar: "المصفوفة ليست كائنًا له نفس المفاتيح",
          en: "An array is not an object with the same keys",
        },
        code: 'return [deepEqual([], []), deepEqual({}, {}), deepEqual([], {}), deepEqual(["a"], { 0: "a" }), deepEqual({ 0: "a" }, ["a"])];',
        expected: [true, true, false, false, false],
      },
    ],
  },
];

export const onceChallenge = first[0];
export const deepEqualChallenge = first[1];
