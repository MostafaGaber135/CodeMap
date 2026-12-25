import type { Challenge } from "../types";

// Challenges for the stations "this, prototypes and classes" and "Copying, immutability and array
// methods". Written for CodeMap. content.test.ts runs each solution against its tests, checks
// that the starter fails, and runs the common wrong answers in wrong-solutions.ts.

export const thisChallenges: Challenge[] = [
  {
    id: "js-event-emitter",
    topic: "this-binding",
    level: "mid",
    title: { ar: "الكلاس `EventEmitter`", en: "An `EventEmitter` class" },
    prompt: {
      ar: "اكتب class اسمها `EventEmitter` فيها أربع methods:\n\n`on(event, listener)` تسجل listener وترجع دالة تزيله عند استدعائها. و`off(event, listener)` تزيل هذا الـ listener فقط. و`once(event, listener)` تسجل listener يعمل مرة واحدة ثم يُزال. و`emit(event, ...args)` تستدعي كل listeners الحدث بترتيب تسجيلها مع المعاملات، وترجع `true` إذا كان للحدث listeners و`false` إذا لم يكن.\n\nإزالة listener أثناء `emit` يجب ألا تجعل listener آخر يُتخطى. وكل نسخة من الـ class مستقلة عن الأخرى.",
      en: "Write a class called `EventEmitter` with four methods:\n\n`on(event, listener)` registers a listener and returns a function that removes it when called. `off(event, listener)` removes that listener only. `once(event, listener)` registers a listener that runs once and is then removed. `emit(event, ...args)` calls every listener of the event in the order they were registered, with the arguments, and returns `true` if the event had listeners and `false` if not.\n\nRemoving a listener during `emit` must not make another listener get skipped. And every instance is independent of the others.",
    },
    hint: {
      ar: "احفظ الـ listeners داخل النسخة، مثلًا في `Map` من اسم الحدث إلى مصفوفة، كحقل في الـ class وليس خارجها. في `emit` مر على نسخة من المصفوفة `[...list]`، حتى لا تتغير المصفوفة التي تمر عليها إذا أُزيل listener أثناء التنفيذ. و`once` يمكن بناؤها من `on`: سجّل دالة تزيل نفسها ثم تستدعي الـ listener.",
      en: "Keep the listeners inside the instance, for example in a `Map` from event name to an array, as a class field, not outside the class. In `emit`, loop over a copy, `[...list]`, so the array you are looping over does not change if a listener is removed meanwhile. `once` can be built on `on`: register a function that removes itself and then calls the listener.",
    },
    functionName: "EventEmitter",
    starter: `class EventEmitter {
  // Write your solution here
}`,
    solution: `class EventEmitter {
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
    tests: [
      {
        name: { ar: "تستدعي الـ listener مع المعاملات", en: "Calls the listener with the arguments" },
        code: `const events = new EventEmitter();
const got = [];
events.on("add", (a, b) => got.push(a + b));
const result = events.emit("add", 2, 3);
return [result, got];`,
        expected: [true, [5]],
      },
      {
        name: { ar: "بترتيب التسجيل", en: "In the order they were registered" },
        code: `const events = new EventEmitter();
const log = [];
events.on("x", () => log.push(1));
events.on("x", () => log.push(2));
events.emit("x");
return log;`,
        expected: [1, 2],
      },
      {
        name: { ar: "حدث بدون listeners يرجع `false`", en: "An event with no listeners returns `false`" },
        code: `const events = new EventEmitter();
const log = [];
events.on("a", () => log.push("a"));
return [events.emit("b"), log.length];`,
        expected: [false, 0],
      },
      {
        name: { ar: "`off` تزيل هذا الـ listener فقط", en: "`off` removes only that listener" },
        code: `const events = new EventEmitter();
const log = [];
const first = () => log.push(1);
events.on("x", first);
events.on("x", () => log.push(2));
events.off("x", first);
events.emit("x");
return log;`,
        expected: [2],
      },
      {
        name: { ar: "الدالة التي ترجعها `on` تزيل الـ listener", en: "The function returned by `on` removes the listener" },
        code: `const events = new EventEmitter();
const log = [];
const stop = events.on("x", () => log.push(1));
stop();
return [events.emit("x"), log.length];`,
        expected: [false, 0],
      },
      {
        name: { ar: "`once` تعمل مرة واحدة فقط", en: "`once` runs only one time" },
        code: `const events = new EventEmitter();
const log = [];
events.once("x", (value) => log.push(value));
events.emit("x", 1);
events.emit("x", 2);
return log;`,
        expected: [1],
      },
      {
        name: { ar: "الإزالة أثناء `emit` لا تتخطى listener آخر", en: "Removing during `emit` does not skip another listener" },
        code: `const events = new EventEmitter();
const log = [];
events.on("x", function first() {
  log.push(1);
  events.off("x", first);
});
events.on("x", () => log.push(2));
events.emit("x");
events.emit("x");
return log;`,
        expected: [1, 2, 2],
      },
      {
        name: { ar: "كل نسخة مستقلة", en: "Every instance is independent" },
        code: `const a = new EventEmitter();
const b = new EventEmitter();
a.on("x", () => {});
return [a.emit("x"), b.emit("x")];`,
        expected: [true, false],
      },
    ],
  },
  {
    id: "js-bind",
    topic: "this-binding",
    level: "mid",
    title: { ar: "الدالة `bind`", en: "The `bind` function" },
    prompt: {
      ar: "اكتب الدالة `bind(fn, thisArg, ...preset)` بدون استخدام `bind` الموجودة في اللغة. ترجع دالة جديدة: عند استدعائها تشغّل `fn` بحيث يكون `this` هو `thisArg`، والمعاملات هي `preset` أولًا ثم معاملات الاستدعاء، وترجع نتيجة `fn`.\n\nالدالة الجديدة يمكن استدعاؤها أي عدد من المرات، و`this` فيها ثابت: لا يغيّره `call` ولا استدعاؤها كـ method.",
      en: "Write `bind(fn, thisArg, ...preset)` without using the language's own `bind`. It returns a new function: when called, it runs `fn` with `this` set to `thisArg` and the arguments `preset` first, then the call's own arguments, and returns `fn`'s result.\n\nThe new function can be called any number of times, and its `this` is fixed: neither `call` nor calling it as a method changes it.",
    },
    hint: {
      ar: "الدالة المرجعة تجمع المعاملات في مصفوفة جديدة في كل استدعاء: `[...preset, ...args]`. لا تضف إلى `preset` نفسها، وإلا تتراكم المعاملات بين الاستدعاءات. ثم استخدم `fn.apply(thisArg, allArgs)` أو `fn.call(thisArg, ...allArgs)` لتحديد `this`.",
      en: "The returned function builds a new array of arguments on every call: `[...preset, ...args]`. Do not push onto `preset` itself, or arguments pile up between calls. Then use `fn.apply(thisArg, allArgs)` or `fn.call(thisArg, ...allArgs)` to set `this`.",
    },
    functionName: "bind",
    starter: `function bind(fn, thisArg, ...preset) {
  // Write your solution here
}`,
    solution: `function bind(fn, thisArg, ...preset) {
  return function (...args) {
    return fn.apply(thisArg, [...preset, ...args]);
  };
}`,
    tests: [
      {
        name: { ar: "تحدد `this`", en: "Sets `this`" },
        code: `function greet() {
  return "Hi " + this.name;
}
return bind(greet, { name: "Sara" })();`,
        expected: "Hi Sara",
      },
      {
        name: { ar: "المعاملات المحفوظة أولًا", en: "Preset arguments come first" },
        code: `function list(...items) {
  return items;
}
return bind(list, null, 1, 2)(3, 4);`,
        expected: [1, 2, 3, 4],
      },
      {
        name: { ar: "ترجع نتيجة `fn`", en: "Returns `fn`'s result" },
        code: `const times = bind((a, b) => a * b, null, 3);
return times(4);`,
        expected: 12,
      },
      {
        name: { ar: "تعمل عدة مرات بمعاملات جديدة", en: "Works many times with new arguments" },
        code: `const add = bind((a, b) => a + b, null, 10);
return [add(1), add(2), add(3)];`,
        expected: [11, 12, 13],
      },
      {
        name: { ar: "`this` لا يتغير بعد ذلك", en: "`this` cannot be changed later" },
        code: `const getName = bind(function () {
  return this.name;
}, { name: "Sara" });
const other = { name: "Omar", getName };
return [getName.call({ name: "Lina" }), other.getName()];`,
        expected: ["Sara", "Sara"],
      },
      {
        name: { ar: "لا تستخدم `fn.bind`", en: "Does not use `fn.bind`" },
        code: `function read() {
  return this.value;
}
read.bind = () => () => "the built-in bind was used";
return bind(read, { value: 42 })();`,
        expected: 42,
      },
      {
        name: { ar: "`this` يمكن أن يكون `null` أو رقمًا في strict mode", en: "`this` can be `null` or a number in strict mode" },
        code: `function self() {
  "use strict";
  return this;
}
return [bind(self, null)(), bind(self, 5)()];`,
        expected: [null, 5],
      },
    ],
  },
];

export const copyingChallenges: Challenge[] = [
  {
    id: "js-group-by",
    topic: "copying-arrays",
    level: "junior",
    title: { ar: "الدالة `groupBy`", en: "The `groupBy` function" },
    prompt: {
      ar: "اكتب الدالة `groupBy(items, keyFn)`. ترجع كائنًا مفاتيحه نتائج `keyFn(item)`، وقيمة كل مفتاح مصفوفة بالعناصر التي أعطت هذا المفتاح، بنفس ترتيبها في المصفوفة الأصلية. لا تغيّر المصفوفة الأصلية.\n\nيجب أن تعمل حتى لو كان المفتاح اسمًا موجودًا في كل كائن، مثل `\"toString\"` أو `\"constructor\"`.\n\nمثال: تجميع الطلبات حسب حالتها، أو المستخدمين حسب المدينة.",
      en: "Write `groupBy(items, keyFn)`. It returns an object whose keys are the results of `keyFn(item)`, and each key's value is an array of the items that gave that key, in their original order. Do not change the original array.\n\nIt must work even when a key is a name every object already has, like `\"toString\"` or `\"constructor\"`.\n\nExample: grouping orders by status, or users by city.",
    },
    hint: {
      ar: "مر على العناصر بالترتيب، واحسب المفتاح، وأضف العنصر إلى مصفوفته. الفخ: `result[key] || []` و`key in result` يجدان `toString` موروثة من الـ prototype. اسأل هل المفتاح خاص بالكائن: `Object.hasOwn(result, key)`، أو ابدأ بـ `Object.create(null)`.",
      en: "Loop over the items in order, compute the key, and add the item to its array. The trap: `result[key] || []` and `key in result` both find `toString` inherited from the prototype. Ask whether the key is the object's own: `Object.hasOwn(result, key)`, or start with `Object.create(null)`.",
    },
    functionName: "groupBy",
    starter: `function groupBy(items, keyFn) {
  // Write your solution here
}`,
    solution: `function groupBy(items, keyFn) {
  const groups = {};
  for (const item of items) {
    const key = keyFn(item);
    if (!Object.hasOwn(groups, key)) groups[key] = [];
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
groupBy(list, (n) => (n > 1 ? "big" : "small"));
return list;`,
        expected: [3, 1, 2],
      },
      {
        name: { ar: "مفاتيح بأسماء موجودة في كل كائن", en: "Keys named like built-in object methods" },
        code: `return groupBy(["toString", "constructor", "toString"], (word) => word);`,
        expected: { toString: ["toString", "toString"], constructor: ["constructor"] },
      },
    ],
  },
  {
    id: "js-deep-clone",
    topic: "copying-arrays",
    level: "mid",
    title: { ar: "الدالة `deepClone`", en: "The `deepClone` function" },
    prompt: {
      ar: "اكتب الدالة `deepClone(value)`. ترجع نسخة عميقة: الكائنات العادية والمصفوفات تُنسخ في كل المستويات، فلا يشترك الأصل والنسخة في أي كائن.\n\nالـ `Date` يُنسخ كـ `Date` جديد بنفس الوقت. والدوال لا تُنسخ، بل تبقى نفس الدالة. والخصائص التي قيمتها `undefined` تبقى. والقيم البسيطة ترجع كما هي. ويجب أن تعمل مع المراجع الدائرية: إذا أشار كائن إلى نفسه، تشير النسخة إلى نفسها.\n\nلا تستخدم `structuredClone` ولا `JSON`: كلاهما لا يحقق هذه الشروط.",
      en: "Write `deepClone(value)`. It returns a deep copy: plain objects and arrays are copied at every level, so the original and the copy share no object.\n\nA `Date` becomes a new `Date` with the same time. Functions are not copied; the copy keeps the same function. Properties whose value is `undefined` stay. Primitives are returned as they are. And it must handle circular references: if an object points to itself, the copy points to itself.\n\nDo not use `structuredClone` or `JSON`: neither meets these rules.",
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
chunk(list, 2);
return list;`,
        expected: [1, 2, 3],
      },
    ],
  },
];
