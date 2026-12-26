import type { Question } from "../types";

// Station: Types and comparison. Written for CodeMap; every `output` is checked by running the code.

export const typesEquality: Question[] = [
  {
    id: "js-equality",
    topic: "types-equality",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ولماذا تختلف نتيجة `==` عن `===`؟",
      en: "What does this code print? And why does `==` give a different result from `===`?",
    },
    code: {
      language: "js",
      source: `console.log(0 == "");
console.log(0 === "");
console.log(null == undefined);
console.log(null == 0);
console.log(NaN === NaN);`,
    },
    output: "true\nfalse\ntrue\nfalse\nfalse",
    answer: {
      short: {
        ar: "`===` يقارن القيمة والنوع معًا بدون أي تحويل. أما `==` فيحوّل النوع فقط إذا كان النوعان مختلفين، حسب قواعد محددة، ثم يقارن. لذلك أستخدم `===` دائمًا، والاستثناء المقبول عادةً هو `value == null` لأنه يتحقق من `null` و`undefined` معًا.",
        en: "The `===` operator compares value and type together, with no conversion. `==` converts only when the types differ, by fixed rules, and then compares. So I always use `===`; the one exception most teams accept is `value == null`, which checks for both `null` and `undefined`.",
      },
      deep: {
        ar: "في `0 == \"\"` تحوّل JavaScript النص الفارغ إلى رقم فيصبح `0`، فتكون النتيجة `true`. أما `0 === \"\"` فتعطي `false` مباشرة لأن النوعين مختلفان.\n\nهناك قاعدة خاصة: `null` و`undefined` يساوي كل منهما الآخر مع `==`، ولا يساويان أي قيمة أخرى، لذلك `null == 0` تعطي `false`.\n\nو`NaN` هي القيمة الوحيدة التي لا تساوي نفسها. للتحقق منها نستخدم `Number.isNaN(value)`.",
        en: "In `0 == \"\"` JavaScript converts the empty string to a number, which becomes `0`, so the result is `true`. `0 === \"\"` is `false` straight away, because the types differ.\n\nThere is a special rule: `null` and `undefined` are equal to each other with `==`, and to nothing else, so `null == 0` is `false`.\n\n`NaN` is the only value that is not equal to itself. To check for it, use `Number.isNaN(value)`.",
      },
      mistake: {
        ar: "الظن أن `null == 0` تعطي `true` لأن `null` «تشبه الصفر». المفاجأة أن `null >= 0` تعطي `true` فعلًا، لأن `>=` تحوّل `null` إلى رقم، بينما `==` لا تفعل ذلك مع `null`.",
        en: "Thinking that `null == 0` is `true` because `null` \"is like zero\". The surprise is that `null >= 0` really is `true`, because `>=` converts `null` to a number, while `==` does not do that with `null`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality",
    ],
  },
  {
    id: "js-typeof",
    topic: "types-equality",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ وكيف تتحقق بشكل صحيح أن القيمة مصفوفة؟",
      en: "What does this code print? And how do you check correctly that a value is an array?",
    },
    code: {
      language: "js",
      source: `console.log(typeof null);
console.log(typeof []);
console.log(Array.isArray([]));
console.log(typeof function () {});
console.log(typeof NaN);
console.log(typeof undefined);`,
    },
    output: "object\nobject\ntrue\nfunction\nnumber\nundefined",
    answer: {
      short: {
        ar: "`typeof` يرجع نوع القيمة كنص، لكن فيه مفاجأتان: `typeof null` يعطي `\"object\"` وهذا خطأ قديم في اللغة بقي للتوافق، والمصفوفة أيضًا `\"object\"`. لذلك أتحقق من المصفوفة بـ `Array.isArray`، ومن `null` بـ `value === null`.",
        en: "`typeof` returns the type name as a string, with two surprises: `typeof null` is `\"object\"`, an old bug in the language kept for compatibility, and an array is also `\"object\"`. So I check for arrays with `Array.isArray`, and for `null` with `value === null`.",
      },
      deep: {
        ar: "في JavaScript سبعة أنواع بسيطة (primitives): `string` و`number` و`bigint` و`boolean` و`undefined` و`symbol` و`null`، وكل ما عداها كائن (object). المصفوفات والتواريخ كائنات، لذلك لا يفرّق بينها `typeof`.\n\nالدوال كائنات أيضًا، لكن `typeof` يعطيها `\"function\"` لأنها قابلة للاستدعاء. و`NaN` نوعه `number` رغم اسمه «ليس رقمًا»: هو نتيجة عملية حسابية فشلت.",
        en: "JavaScript has seven primitive types: `string`, `number`, `bigint`, `boolean`, `undefined`, `symbol` and `null`; everything else is an object. Arrays and dates are objects, so `typeof` cannot tell them apart.\n\nFunctions are objects too, but `typeof` reports `\"function\"` because they can be called. And `NaN` has the type `number` despite its name, \"not a number\": it is the result of a calculation that failed.",
      },
      mistake: {
        ar: "كتابة `typeof value === \"object\"` للتحقق من كائن، ثم استخدام خاصية منه. إذا كانت القيمة `null` يمر الشرط ويحدث `TypeError`. الصحيح: `value !== null && typeof value === \"object\"`.",
        en: "Writing `typeof value === \"object\"` to check for an object, then reading a property from it. If the value is `null`, the check passes and you get a `TypeError`. The correct check is `value !== null && typeof value === \"object\"`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray",
    ],
  },
  {
    id: "js-truthy-falsy",
    topic: "types-equality",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ وما الفرق بين `||` و`??` في السطرين الأخيرين؟",
      en: "What does this code print? And what is the difference between `||` and `??` in the last two lines?",
    },
    code: {
      language: "js",
      source: `const values = { zero: 0, empty: "", textZero: "0", array: [], nothing: null, nan: NaN };

for (const [name, value] of Object.entries(values)) {
  console.log(name, Boolean(value));
}

const count = 0;
console.log(count || 10);
console.log(count ?? 10);`,
    },
    output: "zero false\nempty false\ntextZero true\narray true\nnothing false\nnan false\n10\n0",
    answer: {
      short: {
        ar: "القيم الـ falsy قليلة ومحددة: `false` و`0` و`\"\"` و`null` و`undefined` و`NaN` (ومعها `-0` و`0n`). أي شيء آخر truthy، حتى النص `\"0\"` والمصفوفة الفارغة. و`||` يرجع القيمة البديلة عند أي falsy، أما `??` فلا يرجعها إلا عند `null` أو `undefined`، لذلك يحافظ على الصفر.",
        en: "The falsy values are a short, fixed list: `false`, `0`, `\"\"`, `null`, `undefined` and `NaN`, plus `-0` and `0n`. Everything else is truthy, even the string `\"0\"` and an empty array. `||` falls back on any falsy value, while `??` falls back only on `null` or `undefined`, so it keeps a real zero.",
      },
      deep: {
        ar: "عندما تضع قيمة في `if` أو مع `||` و`&&` تحوّلها JavaScript إلى `boolean`. المصفوفة الفارغة والكائن الفارغ كائنان، والكائنات كلها truthy مهما كانت فارغة. للتحقق من أن المصفوفة فارغة نكتب `array.length === 0`.\n\n`a || b` يرجع `a` إذا كانت truthy وإلا `b`. لذلك `count || 10` يعطي `10` لأن الصفر falsy، وهذا خطأ إذا كان الصفر قيمة صحيحة مثل عدد العناصر. `a ?? b` يرجع `b` فقط إذا كانت `a` هي `null` أو `undefined`.",
        en: "When a value appears in an `if`, or with `||` and `&&`, JavaScript converts it to a `boolean`. An empty array and an empty object are objects, and every object is truthy, however empty. To check that an array is empty, write `array.length === 0`.\n\n`a || b` returns `a` if it is truthy, otherwise `b`. So `count || 10` gives `10`, because zero is falsy, which is wrong when zero is a real value such as a number of items. `a ?? b` returns `b` only when `a` is `null` or `undefined`.",
      },
      mistake: {
        ar: "كتابة `if (items)` للتحقق من وجود عناصر في المصفوفة. المصفوفة الفارغة truthy، فيدخل الشرط حتى لو لم يوجد أي عنصر. والخطأ الثاني: `const page = input || 1` حيث يتحول الإدخال `0` إلى `1` بدون أن تقصد.",
        en: "Writing `if (items)` to check that an array has items. An empty array is truthy, so the condition passes even with no items at all. The second mistake: `const page = input || 1`, where an input of `0` silently becomes `1`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Glossary/Falsy",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing",
    ],
  },
  {
    id: "js-plus-coercion",
    topic: "types-equality",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع كل سطر؟ ولماذا يتصرف `+` بشكل مختلف عن `-` و`*`؟",
      en: "What does each line print? And why does `+` behave differently from `-` and `*`?",
    },
    code: {
      language: "js",
      source: `console.log(1 + "2");
console.log("3" - 1);
console.log("5" * "2");
console.log(true + 1);
console.log(1 + 2 + "3");
console.log("1" + 2 + 3);
console.log(JSON.stringify([] + []));
console.log([] + {});`,
    },
    output: '12\n2\n10\n2\n33\n123\n""\n[object Object]',
    answer: {
      short: {
        ar: "`+` له وظيفتان: جمع الأرقام ودمج النصوص. إذا كان أحد الطرفين نصًا، بعد تحويل الكائنات إلى قيم بسيطة، يصبح دمجًا. أما `-` و`*` فليس لهما معنى مع النصوص، فيحوّلان الطرفين إلى أرقام دائمًا. والعملية تُقرأ من اليسار لليمين، لذلك `1 + 2 + \"3\"` يعطي `\"33\"`.",
        en: "`+` has two jobs: adding numbers and joining strings. If either side is a string, after objects are turned into primitives, it joins. `-` and `*` mean nothing for strings, so they always convert both sides to numbers. And it runs left to right, which is why `1 + 2 + \"3\"` gives `\"33\"`.",
      },
      deep: {
        ar: "مع `+` تحوّل JavaScript كل طرف أولًا إلى قيمة بسيطة (primitive). المصفوفة تتحول إلى نص بربط عناصرها، فالمصفوفة الفارغة تصبح `\"\"`، والكائن العادي يصبح `\"[object Object]\"`. لذلك `[] + []` نص فارغ، و`[] + {}` هو `\"[object Object]\"`.\n\nبعد ذلك: إذا كان أي طرف نصًا يتم الدمج، وإلا تتحول القيمتان إلى أرقام. لذلك `true + 1` يعطي `2` لأن `true` تصبح `1`.\n\nفي `1 + 2 + \"3\"` يُحسب `1 + 2` أولًا فيعطي `3`، ثم `3 + \"3\"` يعطي `\"33\"`. وفي `\"1\" + 2 + 3` يبدأ الدمج من أول خطوة فيعطي `\"123\"`.",
        en: "With `+`, JavaScript first turns each side into a primitive. An array becomes a string by joining its items, so an empty array becomes `\"\"`, and a plain object becomes `\"[object Object]\"`. That is why `[] + []` is an empty string, and `[] + {}` is `\"[object Object]\"`.\n\nThen: if either side is a string, it joins; otherwise both become numbers. So `true + 1` is `2`, because `true` becomes `1`.\n\nIn `1 + 2 + \"3\"`, `1 + 2` runs first and gives `3`, then `3 + \"3\"` gives `\"33\"`. In `\"1\" + 2 + 3`, joining starts from the first step, giving `\"123\"`.",
      },
      mistake: {
        ar: "جمع قيم قادمة من حقل إدخال أو من رابط مباشرة: `input.value + 1` يعطي `\"51\"` وليس `6`. القيم القادمة من الـ DOM والـ URL نصوص دائمًا، فحوّلها أولًا بـ `Number(value)`.",
        en: "Adding values straight from an input field or a URL: `input.value + 1` gives `\"51\"`, not `6`. Values from the DOM and the URL are always strings, so convert them first with `Number(value)`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#type_coercion",
    ],
  },
  {
    id: "js-object-is",
    topic: "types-equality",
    level: "mid",
    prompt: {
      ar: "قارن بين `===` و`Object.is`. ماذا يطبع هذا الكود؟ ولماذا تجد `includes` القيمة `NaN` بينما لا تجدها `indexOf`؟",
      en: "Compare `===` and `Object.is`. What does this code print? And why does `includes` find `NaN` while `indexOf` does not?",
    },
    code: {
      language: "js",
      source: `console.log(NaN === NaN);
console.log(Object.is(NaN, NaN));
console.log(0 === -0);
console.log(Object.is(0, -0));
console.log([NaN].indexOf(NaN));
console.log([NaN].includes(NaN));`,
    },
    output: "false\ntrue\ntrue\nfalse\n-1\ntrue",
    answer: {
      short: {
        ar: "`Object.is` مثل `===` تمامًا إلا في حالتين: يعتبر `NaN` مساويًا لنفسه، ويفرّق بين `0` و`-0`. و`indexOf` يبحث بـ `===` فلا يجد `NaN` أبدًا، أما `includes` فيستخدم مقارنة اسمها SameValueZero، تعامل `NaN` كقيمة مساوية لنفسها. لذلك للبحث عن `NaN` أستخدم `includes` أو `Number.isNaN`.",
        en: "`Object.is` is exactly like `===` except in two cases: it treats `NaN` as equal to itself, and it tells `0` and `-0` apart. `indexOf` searches with `===`, so it never finds `NaN`, while `includes` uses a comparison called SameValueZero, which treats `NaN` as equal to itself. So to look for `NaN` I use `includes` or `Number.isNaN`.",
      },
      deep: {
        ar: "في JavaScript عدة طرق للمقارنة: `==` مع تحويل النوع، و`===` بدون تحويل، و`Object.is` (اسمها في المواصفات SameValue)، وSameValueZero التي تستخدمها `includes` و`Map` و`Set`.\n\nSameValueZero مثل `Object.is` لكنها تعتبر `0` و`-0` متساويين. لهذا يمكن أن يحتوي `Set` على `NaN` مرة واحدة فقط.\n\nفي React يستخدم `useState` و`useEffect` المقارنة `Object.is` لمعرفة هل تغيّرت القيمة. ولهذا تهم هذه الفروق في الواقع وليس في الأسئلة فقط.",
        en: "JavaScript has several ways to compare: `==` with type conversion, `===` without it, `Object.is` (called SameValue in the specification), and SameValueZero, which `includes`, `Map` and `Set` use.\n\nSameValueZero is like `Object.is` but treats `0` and `-0` as equal. This is why a `Set` holds `NaN` only once.\n\nIn React, `useState` and `useEffect` use `Object.is` to decide whether a value changed. So these differences matter in real code, not only in interview questions.",
      },
      mistake: {
        ar: "استخدام `isNaN(value)` العامة للتحقق. هي تحوّل القيمة إلى رقم أولًا، فتعطي `true` للنص `\"abc\"` مثلًا. `Number.isNaN(value)` لا تحوّل شيئًا، ولا تعطي `true` إلا للقيمة `NaN` نفسها.",
        en: "Using the global `isNaN(value)` for the check. It converts the value to a number first, so it returns `true` for a string like `\"abc\"`. `Number.isNaN(value)` converts nothing and returns `true` only for `NaN` itself.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes",
    ],
  },
  {
    id: "js-reference-equality",
    topic: "types-equality",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ولماذا لا يتساوى كائنان لهما نفس المحتوى؟",
      en: "What does this code print? And why are two objects with the same content not equal?",
    },
    code: {
      language: "js",
      source: `const a = { id: 1 };
const b = { id: 1 };
const c = a;

console.log(a === b);
console.log(a === c);

c.id = 2;
console.log(a.id);

console.log([1, 2] === [1, 2]);
console.log(JSON.stringify(a) === JSON.stringify({ id: 2 }));`,
    },
    output: "false\ntrue\n2\nfalse\ntrue",
    answer: {
      short: {
        ar: "الكائنات والمصفوفات تُقارن بالمرجع (reference) وليس بالمحتوى. `a` و`b` كائنان مختلفان في الذاكرة لهما نفس المحتوى، فالمقارنة `false`. أما `c = a` فلا تنسخ الكائن؛ تجعل `c` يشير إلى نفس الكائن، لذلك تغيير `c.id` يظهر في `a.id`.",
        en: "Objects and arrays are compared by reference, not by content. `a` and `b` are two different objects in memory with the same content, so the comparison is `false`. `c = a` does not copy the object; it makes `c` point to the same one, so changing `c.id` shows up in `a.id`.",
      },
      deep: {
        ar: "القيم البسيطة مثل الأرقام والنصوص تُقارن بقيمتها. أما الكائن فالمتغير يحمل مرجعًا إليه، و`===` يسأل: هل يشير المتغيران إلى نفس الكائن؟\n\nلمقارنة المحتوى نحتاج دالة تمر على المفاتيح (deep equal). `JSON.stringify` يبدو حلًا سريعًا، لكنه يعتمد على ترتيب المفاتيح ويتجاهل قيم `undefined` والدوال، فلا يصلح دائمًا.\n\nهذا مهم جدًا في React: تغيير كائن في الـ state بدل إنشاء كائن جديد يجعل React يرى نفس المرجع، فلا يعيد الـ render.",
        en: "Primitive values such as numbers and strings are compared by value. With an object, the variable holds a reference to it, and `===` asks: do both variables point to the same object?\n\nTo compare content you need a function that walks the keys (a deep equal). `JSON.stringify` looks like a quick fix, but it depends on key order and drops `undefined` values and functions, so it does not always work.\n\nThis matters a lot in React: changing an object in state instead of creating a new one means React sees the same reference and skips the re-render.",
      },
      mistake: {
        ar: "الظن أن `const copy = original` تنسخ الكائن، ثم تعديل `copy` والتفاجؤ بأن `original` تغيّر أيضًا. للنسخ نستخدم `{ ...original }` أو `structuredClone(original)` حسب العمق المطلوب.",
        en: "Thinking `const copy = original` copies the object, then changing `copy` and being surprised that `original` changed too. To copy, use `{ ...original }` or `structuredClone(original)`, depending on how deep the copy must be.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects#comparing_objects",
    ],
  },
];
