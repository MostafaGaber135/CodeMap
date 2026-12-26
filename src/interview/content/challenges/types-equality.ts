import type { Challenge } from "../types";

export const typesEqualityChallenges: Challenge[] = [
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
