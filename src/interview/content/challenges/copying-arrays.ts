import type { Challenge } from "../types";

export const copyingArraysChallenges: Challenge[] = [
  {
    id: "js-group-by",
    topic: "copying-arrays",
    level: "junior",
    title: { ar: "الدالة `groupBy`", en: "The `groupBy` function" },
    prompt: {
      ar: "اكتب الدالة `groupBy(items, keyFn)`. ترجع كائنًا مفاتيحه نتائج `keyFn(item)`، وقيمة كل مفتاح مصفوفة بالعناصر التي أعطت هذا المفتاح، بنفس ترتيبها في المصفوفة الأصلية. لا تغيّر المصفوفة الأصلية.\n\nيجب أن تعمل حتى لو كان المفتاح اسمًا موجودًا في كل كائن، مثل `\"toString\"` أو `\"constructor\"` أو `\"__proto__\"`.\n\nمثال: تجميع الطلبات حسب حالتها، أو المستخدمين حسب المدينة.",
      en: "Write `groupBy(items, keyFn)`. It returns an object whose keys are the results of `keyFn(item)`, and each key's value is an array of the items that gave that key, in their original order. Do not change the original array.\n\nIt must work even when a key is a name every object already has, like `\"toString\"`, `\"constructor\"` or `\"__proto__\"`.\n\nExample: grouping orders by status, or users by city.",
    },
    hint: {
      ar: "مر على العناصر بالترتيب، واحسب المفتاح، وأضف العنصر إلى مصفوفته. الفخ: `result[key] || []` و`key in result` يجدان `toString` موروثة من الـ prototype، والكتابة في `result[\"__proto__\"]` في كائن عادي تغيّر الـ prototype بدل أن تضيف مفتاحًا. ابدأ بـ `Object.create(null)`: كائن بدون prototype، فلا يوجد فيه أي اسم من قبل. و`Object.groupBy` الموجودة في اللغة ترجع كائنًا مثله.",
      en: "Loop over the items in order, compute the key, and add the item to its array. The trap: `result[key] || []` and `key in result` both find `toString` inherited from the prototype, and on a normal object, writing to `result[\"__proto__\"]` changes the prototype instead of adding a key. Start with `Object.create(null)`: an object with no prototype, so no name is taken. JavaScript's own `Object.groupBy` returns an object like that too.",
    },
    functionName: "groupBy",
    starter: `function groupBy(items, keyFn) {
  // Write your solution here
}`,
    solution: `function groupBy(items, keyFn) {
  const groups = Object.create(null);
  for (const item of items) {
    const key = keyFn(item);
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  }
  return groups;
}`,
    tests: [
      {
        name: { ar: "تجمع حسب خاصية", en: "Groups by a property" },
        code: `const users = [
  { name: "Sara", city: "Cairo" },
  { name: "Omar", city: "Giza" },
  { name: "Lina", city: "Cairo" },
];
return groupBy(users, (user) => user.city);`,
        expected: {
          Cairo: [
            { name: "Sara", city: "Cairo" },
            { name: "Lina", city: "Cairo" },
          ],
          Giza: [{ name: "Omar", city: "Giza" }],
        },
      },
      {
        name: { ar: "تحافظ على الترتيب داخل كل مجموعة", en: "Keeps the order inside each group" },
        code: `return groupBy([1, 2, 3, 4, 5], (n) => (n % 2 ? "odd" : "even"));`,
        expected: { odd: [1, 3, 5], even: [2, 4] },
      },
      {
        name: { ar: "المصفوفة الفارغة تعطي كائنًا فارغًا", en: "An empty array gives an empty object" },
        code: `return groupBy([], (x) => x);`,
        expected: {},
      },
      {
        name: { ar: "المفاتيح الرقمية تصبح نصوصًا", en: "Number keys become strings" },
        code: `const groups = groupBy([1.5, 1.2, 2.7], Math.floor);
return [Object.keys(groups), groups["1"]];`,
        expected: [["1", "2"], [1.5, 1.2]],
      },
      {
        name: { ar: "لا تغيّر المصفوفة الأصلية", en: "Does not change the original array" },
        code: `const list = [3, 1, 2];
const groups = groupBy(list, (n) => (n > 1 ? "big" : "small"));
return [groups.big, list];`,
        expected: [[3, 2], [3, 1, 2]],
      },
      {
        name: { ar: "مفاتيح بأسماء موجودة في كل كائن", en: "Keys named like built-in object methods" },
        code: `return groupBy(["toString", "constructor", "toString"], (word) => word);`,
        expected: { toString: ["toString", "toString"], constructor: ["constructor"] },
      },
      {
        name: { ar: "المفتاح `\"__proto__\"` مثل أي مفتاح", en: "The key `\"__proto__\"` is a key like any other" },
        code: `const groups = groupBy(["__proto__", "a", "__proto__"], (word) => word);
return [Object.keys(groups), groups["__proto__"]];`,
        expected: [["__proto__", "a"], ["__proto__", "__proto__"]],
      },
    ],
  },
  {
    id: "js-deep-clone",
    topic: "copying-arrays",
    level: "mid",
    title: { ar: "الدالة `deepClone`", en: "The `deepClone` function" },
    prompt: {
      ar: "اكتب الدالة `deepClone(value)`. ترجع نسخة عميقة: الكائنات العادية والمصفوفات تُنسخ في كل المستويات، فلا يشترك الأصل والنسخة في أي كائن.\n\nالـ `Date` يُنسخ كـ `Date` جديد بنفس الوقت. والدوال لا تُنسخ، بل تبقى نفس الدالة. والخصائص التي قيمتها `undefined` تبقى. والقيم البسيطة ترجع كما هي. ويجب أن تعمل مع المراجع الدائرية: إذا أشار كائن إلى نفسه، تشير النسخة إلى نفسها.\n\nلا تستخدم `structuredClone` ولا `JSON`: كلاهما لا يحقق هذه الشروط.\n\nمتروك عمدًا: `Map` و`Set` والكائنات المُنشأة من class. قد تُسأل عنها في المقابلة.",
      en: "Write `deepClone(value)`. It returns a deep copy: plain objects and arrays are copied at every level, so the original and the copy share no object.\n\nA `Date` becomes a new `Date` with the same time. Functions are not copied; the copy keeps the same function. Properties whose value is `undefined` stay. Primitives are returned as they are. And it must handle circular references: if an object points to itself, the copy points to itself.\n\nDo not use `structuredClone` or `JSON`: neither meets these rules.\n\nLeft out on purpose: `Map`, `Set` and class instances. An interviewer may ask about them.",
    },
    hint: {
      ar: "الدالة recursive: القيم البسيطة والدوال ترجع كما هي، والتاريخ `new Date(value.getTime())`، والمصفوفة أو الكائن ننشئ لهما نسخة فارغة ثم ننسخ كل مفتاح باستدعاء `deepClone` عليه. للمراجع الدائرية: `Map` من الأصل إلى نسخته، تمررها في الاستدعاءات. سجّل النسخة في الـ `Map` قبل نسخ المفاتيح، وإذا رأيت كائنًا موجودًا فيها فارجع نسخته.",
      en: "The function is recursive: primitives and functions come back as they are, a date becomes `new Date(value.getTime())`, and for an array or object you create an empty copy, then copy each key by calling `deepClone` on it. For circular references: a `Map` from each original to its copy, passed through the calls. Record the copy in the `Map` before copying the keys, and when you meet an object that is already there, return its copy.",
    },
    functionName: "deepClone",
    starter: `function deepClone(value) {
  // Write your solution here
}`,
    solution: `function deepClone(value, seen = new Map()) {
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return new Date(value.getTime());
  if (seen.has(value)) return seen.get(value);

  const copy = Array.isArray(value) ? [] : {};
  seen.set(value, copy);
  for (const key of Object.keys(value)) {
    copy[key] = deepClone(value[key], seen);
  }
  return copy;
}`,
    tests: [
      {
        name: { ar: "القيم البسيطة ترجع كما هي", en: "Primitives come back as they are" },
        code: `return [deepClone(1), deepClone("a"), deepClone(null), deepClone(true)];`,
        expected: [1, "a", null, true],
      },
      {
        name: { ar: "نفس المحتوى في كل المستويات", en: "Same content at every level" },
        code: `return deepClone({ a: 1, b: { c: [1, 2, { d: 3 }] } });`,
        expected: { a: 1, b: { c: [1, 2, { d: 3 }] } },
      },
      {
        name: { ar: "لا يوجد كائن مشترك مع الأصل", en: "No object is shared with the original" },
        code: `const original = { a: { b: 1 }, list: [{ x: 1 }] };
const copy = deepClone(original);
copy.a.b = 2;
copy.list[0].x = 9;
return [original.a.b, original.list[0].x, copy.a !== original.a, copy.list !== original.list];`,
        expected: [1, 1, true, true],
      },
      {
        name: { ar: "المصفوفات تبقى مصفوفات", en: "Arrays stay arrays" },
        code: `const copy = deepClone([1, [2, 3]]);
return [Array.isArray(copy), Array.isArray(copy[1]), copy.length];`,
        expected: [true, true, 2],
      },
      {
        name: { ar: "التاريخ يصبح `Date` جديدًا بنفس الوقت", en: "A date becomes a new `Date` with the same time" },
        code: `const when = new Date(2026, 0, 1);
const copy = deepClone({ when });
return [copy.when instanceof Date, copy.when !== when, copy.when.getTime() === when.getTime()];`,
        expected: [true, true, true],
      },
      {
        name: { ar: "الدوال تبقى نفس الدالة", en: "Functions stay the same function" },
        code: `const greet = () => "hi";
const copy = deepClone({ greet });
return [copy.greet === greet, copy.greet()];`,
        expected: [true, "hi"],
      },
      {
        name: { ar: "الخصائص التي قيمتها `undefined` تبقى", en: "Properties set to `undefined` stay" },
        code: `const copy = deepClone({ a: undefined, b: 1 });
return Object.keys(copy);`,
        expected: ["a", "b"],
      },
      {
        name: { ar: "المراجع الدائرية", en: "Circular references" },
        code: `const original = { name: "loop" };
original.self = original;
const copy = deepClone(original);
return [copy.self === copy, copy !== original, copy.name];`,
        expected: [true, true, "loop"],
      },
    ],
  },
  {
    id: "js-chunk",
    topic: "copying-arrays",
    level: "junior",
    title: { ar: "الدالة `chunk`", en: "The `chunk` function" },
    prompt: {
      ar: "اكتب الدالة `chunk(items, size)`. تقسم المصفوفة إلى مصفوفات صغيرة طول كل منها `size`، والأخيرة قد تكون أقصر. إذا لم يكن `size` عددًا صحيحًا موجبًا ترجع مصفوفة فارغة. لا تغيّر المصفوفة الأصلية.\n\nمثال عملي: تقسيم قائمة إلى صفحات، أو إرسال البيانات إلى الخادم على دفعات.",
      en: "Write `chunk(items, size)`. It splits the array into smaller arrays of length `size`; the last one may be shorter. If `size` is not a positive whole number, return an empty array. Do not change the original array.\n\nA real use: splitting a list into pages, or sending data to a server in batches.",
    },
    hint: {
      ar: "حلقة تبدأ من `0` وتزيد بمقدار `size` في كل مرة، وفي كل خطوة `items.slice(i, i + size)`. الـ `slice` لا تغيّر الأصل، وتتوقف عند نهاية المصفوفة وحدها، فتعطي الجزء الأخير الأقصر. تحقق من `size` أولًا: `Number.isInteger(size) && size > 0`، وإلا قد تدخل في حلقة لا تنتهي.",
      en: "A loop from `0` that steps by `size`, taking `items.slice(i, i + size)` each time. `slice` does not change the original and stops at the end of the array by itself, which gives the shorter last part. Check `size` first: `Number.isInteger(size) && size > 0`, or you may end up in a loop that never ends.",
    },
    functionName: "chunk",
    starter: `function chunk(items, size) {
  // Write your solution here
}`,
    solution: `function chunk(items, size) {
  if (!Number.isInteger(size) || size < 1) return [];
  const result = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}`,
    tests: [
      {
        name: { ar: "تقسيم متساوٍ", en: "An even split" },
        code: `return chunk([1, 2, 3, 4], 2);`,
        expected: [
          [1, 2],
          [3, 4],
        ],
      },
      {
        name: { ar: "الجزء الأخير أقصر", en: "The last part is shorter" },
        code: `return chunk([1, 2, 3, 4, 5], 2);`,
        expected: [[1, 2], [3, 4], [5]],
      },
      {
        name: { ar: "`size` أكبر من المصفوفة", en: "`size` bigger than the array" },
        code: `return chunk([1, 2], 5);`,
        expected: [[1, 2]],
      },
      {
        name: { ar: "المصفوفة الفارغة", en: "An empty array" },
        code: `return chunk([], 3);`,
        expected: [],
      },
      {
        name: { ar: "`size` يساوي 1", en: "`size` of 1" },
        code: `return chunk(["a", "b"], 1);`,
        expected: [["a"], ["b"]],
      },
      {
        name: { ar: "`size` غير صالح يعطي مصفوفة فارغة", en: "An invalid `size` gives an empty array" },
        code: `return [chunk([1, 2], 0), chunk([1, 2], -1), chunk([1, 2], 1.5)];`,
        expected: [[], [], []],
      },
      {
        name: { ar: "لا تغيّر المصفوفة الأصلية", en: "Does not change the original array" },
        code: `const list = [1, 2, 3];
const parts = chunk(list, 2);
return [parts, list];`,
        expected: [[[1, 2], [3]], [1, 2, 3]],
      },
    ],
  },
];
