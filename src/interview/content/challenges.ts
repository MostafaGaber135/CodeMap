import type { Challenge } from "./types";

// Written for CodeMap. content.test.ts runs each `solution` against its tests,
// and checks that the `starter` code fails them (so the tests really test something).

export const challenges: Challenge[] = [
  {
    id: "js-once",
    topic: "closures",
    level: "junior",
    title: { ar: "الدالة `once`" },
    prompt: {
      ar: "اكتب الدالة `once(fn)`. ترجع دالة جديدة: أول استدعاء لها يشغّل `fn` بنفس المعاملات ويرجع نتيجتها. أي استدعاء بعد ذلك لا يشغّل `fn` مرة أخرى، ويرجع نتيجة أول مرة.\n\nهذا سؤال closures شائع: الدالة الجديدة تتذكر هل عملت من قبل، وماذا كانت النتيجة.",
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
        name: { ar: "ترجع نتيجة أول استدعاء" },
        code: "const add = once((a, b) => a + b);\nreturn add(2, 3);",
        expected: 5,
      },
      {
        name: { ar: "لا تشغّل `fn` أكثر من مرة" },
        code: "let calls = 0;\nconst f = once(() => {\n  calls += 1;\n  return \"done\";\n});\nf();\nf();\nf();\nreturn calls;",
        expected: 1,
      },
      {
        name: { ar: "تتجاهل المعاملات الجديدة بعد أول مرة" },
        code: "const add = once((a, b) => a + b);\nadd(1, 1);\nreturn add(10, 10);",
        expected: 2,
      },
      {
        name: { ar: "تحفظ النتيجة حتى لو كانت `undefined`" },
        code: "let calls = 0;\nconst f = once(() => {\n  calls += 1;\n});\nf();\nf();\nreturn [f() === undefined, calls];",
        expected: [true, 1],
      },
      {
        name: { ar: "تمرر قيمة `this` الصحيحة إلى `fn`" },
        code: "const counter = {\n  n: 41,\n  next: once(function () {\n    return this.n + 1;\n  }),\n};\nreturn counter.next();",
        expected: 42,
      },
    ],
  },
  {
    id: "js-deep-equal",
    topic: "types-equality",
    level: "mid",
    title: { ar: "الدالة `deepEqual`" },
    prompt: {
      ar: "اكتب الدالة `deepEqual(a, b)`. ترجع `true` إذا كانت القيمتان متساويتين في المحتوى:\n\nالأرقام والنصوص والقيم البسيطة تُقارن بـ `===`. المصفوفات تُقارن عنصرًا بعنصر وبنفس الترتيب. الكائنات العادية يجب أن تملك نفس المفاتيح بنفس القيم. لا تحتاج لدعم `Date` أو `Map` أو `Set`.",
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
        name: { ar: "القيم البسيطة" },
        code: "return [deepEqual(1, 1), deepEqual(\"a\", \"a\"), deepEqual(1, \"1\")];",
        expected: [true, true, false],
      },
      {
        name: { ar: "كائنات ومصفوفات متداخلة" },
        code: "return deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] });",
        expected: true,
      },
      {
        name: { ar: "ترتيب عناصر المصفوفة مهم" },
        code: "return deepEqual([1, 2], [2, 1]);",
        expected: false,
      },
      {
        name: { ar: "مفتاح زائد يجعلهما مختلفين حتى لو قيمته `undefined`" },
        code: "return deepEqual({ a: 1 }, { a: 1, b: undefined });",
        expected: false,
      },
      {
        name: { ar: "`null` لا يساوي كائنًا فارغًا" },
        code: "return [deepEqual(null, {}), deepEqual(null, null)];",
        expected: [false, true],
      },
      {
        name: { ar: "المصفوفة الفارغة ليست كائنًا فارغًا" },
        code: "return deepEqual([], {});",
        expected: false,
      },
    ],
  },
];
