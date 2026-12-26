import type { Question } from "../types";

// Station: Copying, immutability and array methods. Written for CodeMap; every `output` is checked by running the code.

export const copyingArrays: Question[] = [
  {
    id: "js-shallow-copy",
    topic: "copying-arrays",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ما الفرق بين النسخ بالـ spread والنسخ بـ `structuredClone`؟",
      en: "What does this code print? What is the difference between copying with spread and copying with `structuredClone`?",
    },
    code: {
      language: "js",
      source: `const original = { name: "Sara", address: { city: "Cairo" }, tags: ["js"] };

const shallow = { ...original };
shallow.name = "Omar";
shallow.address.city = "Giza";

const deep = structuredClone(original);
deep.tags.push("react");

console.log(original.name);
console.log(original.address.city);
console.log(original.tags.length);
console.log(shallow.address === original.address);
console.log(deep.address === original.address);`,
    },
    output: "Sara\nGiza\n1\ntrue\nfalse",
    answer: {
      short: {
        ar: "الـ spread `{ ...original }` ينسخ المستوى الأول فقط، وهذا اسمه shallow copy. الخصائص البسيطة مثل `name` تُنسخ، أما الكائنات الداخلية مثل `address` فينسخ مرجعها فقط، فيبقى الكائنان يشتركان فيها. لذلك تغيير `shallow.address.city` غيّر الأصل. أما `structuredClone` فتعمل deep copy، فلا شيء مشترك.",
        en: "Spread, `{ ...original }`, copies only the first level; that is a shallow copy. Primitive properties like `name` are copied, but for nested objects like `address` only the reference is copied, so both objects share them. That is why changing `shallow.address.city` changed the original. `structuredClone` makes a deep copy, so nothing is shared.",
      },
      deep: {
        ar: "`Object.assign({}, obj)` و`[...array]` و`array.slice()` كلها shallow copies مثل الـ spread.\n\n`structuredClone` موجودة في المتصفحات الحديثة وفي Node. تنسخ الكائنات المتداخلة والـ `Date` والـ `Map` والـ `Set`، وتتعامل مع المراجع الدائرية. لكنها ترمي خطأ إذا وجدت دالة، ولا تحتفظ بالـ prototype الخاص بنسخ الـ classes.\n\nالطريقة القديمة `JSON.parse(JSON.stringify(obj))` تفقد أشياء بدون أي خطأ: التاريخ يصبح نصًا، وتختفي الخصائص التي قيمتها `undefined` أو دالة.",
        en: "`Object.assign({}, obj)`, `[...array]` and `array.slice()` are all shallow copies, like spread.\n\n`structuredClone` exists in modern browsers and in Node. It copies nested objects, `Date`, `Map` and `Set`, and handles circular references. But it throws if it meets a function, and it does not keep the prototype of class instances.\n\nThe old trick, `JSON.parse(JSON.stringify(obj))`, silently loses things: a date becomes a string, and properties whose value is `undefined` or a function disappear.",
      },
      mistake: {
        ar: "تحديث state متداخل في React بـ spread للمستوى الأول فقط، مثل `{ ...user }`، ثم تعديل `user.address.city` مباشرة. الكائن الداخلي ما زال نفس المرجع، فقد تتغير القيمة القديمة أيضًا. انسخ كل مستوى تغيّره: `{ ...user, address: { ...user.address, city } }`.",
        en: "Updating nested state in React with a first-level spread, like `{ ...user }`, then changing `user.address.city` directly. The nested object is still the same reference, so the old value may change too. Copy every level you change: `{ ...user, address: { ...user.address, city } }`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Glossary/Shallow_copy",
      "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax",
    ],
  },
  {
    id: "js-mutating-methods",
    topic: "copying-arrays",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ أي دوال المصفوفات تغيّر المصفوفة الأصلية وأيها ترجع مصفوفة جديدة؟",
      en: "What does this code print? Which array methods change the original array, and which return a new one?",
    },
    code: {
      language: "js",
      source: `const prices = [30, 10, 20];
const sorted = prices.sort((a, b) => a - b);
console.log(prices.join(","));
console.log(sorted === prices);

const scores = [3, 1, 2];
const sortedCopy = scores.toSorted((a, b) => a - b);
console.log(scores.join(","));
console.log(sortedCopy.join(","));

const items = ["a", "b", "c", "d"];
const removed = items.splice(1, 2);
console.log(items.join(","), removed.join(","));`,
    },
    output: "10,20,30\ntrue\n3,1,2\n1,2,3\na,d b,c",
    answer: {
      short: {
        ar: "`sort` و`reverse` و`splice` و`push` و`pop` تغيّر المصفوفة نفسها. و`sort` ترجع نفس المصفوفة، لذلك `sorted === prices` تعطي `true`. أما `map` و`filter` و`slice` و`toSorted` فترجع مصفوفة جديدة وتترك الأصل كما هو. في React والكود الذي يعتمد على immutability أستخدم الدوال التي ترجع نسخة.",
        en: "`sort`, `reverse`, `splice`, `push` and `pop` change the array itself. `sort` returns that same array, which is why `sorted === prices` is `true`. `map`, `filter`, `slice` and `toSorted` return a new array and leave the original alone. In React, and any code that relies on immutability, I use the methods that return a copy.",
      },
      deep: {
        ar: "`splice(start, count)` تحذف عناصر من المصفوفة نفسها وترجع ما حذفته. أما `slice(start, end)` فتقرأ جزءًا بدون تغيير الأصل. الاسمان متشابهان، والفرق كبير.\n\nفي ES2023 أُضيفت نسخ لا تغيّر الأصل: `toSorted` و`toReversed` و`toSpliced` و`with(index, value)`. هي موجودة في المتصفحات الحديثة. وقبلها كان الحل نسخ المصفوفة أولًا: `[...scores].sort(...)`.",
        en: "`splice(start, count)` removes items from the array itself and returns what it removed. `slice(start, end)` reads a part without changing the original. The names are similar; the difference is big.\n\nES2023 added versions that leave the original alone: `toSorted`, `toReversed`, `toSpliced` and `with(index, value)`. They exist in modern browsers. Before that, the fix was to copy first: `[...scores].sort(...)`.",
      },
      mistake: {
        ar: "كتابة `const sorted = list.sort()` على مصفوفة جاءت من props أو state، والظن أن الأصل لم يتغير. `sort` غيّرت المصفوفة الأصلية، وهذا قد يسبب أخطاء صعبة التتبع في أماكن أخرى تستخدم نفس المصفوفة.",
        en: "Writing `const sorted = list.sort()` on an array from props or state and assuming the original is untouched. `sort` changed the original array, which can cause hard-to-trace bugs anywhere else that uses it.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice",
    ],
  },
  {
    id: "js-sort-numbers",
    topic: "copying-arrays",
    level: "junior",
    prompt: {
      ar: "في هذا الكود خطأ في الترتيب. ماذا يطبع؟ ولماذا لا يرتب `sort()` الأرقام كما نتوقع؟",
      en: "This code sorts incorrectly. What does it print? And why does `sort()` not order numbers as you would expect?",
    },
    code: {
      language: "js",
      source: `const ages = [25, 100, 9, 1];
console.log(ages.sort().join(","));

const fixed = [25, 100, 9, 1];
console.log(fixed.sort((a, b) => a - b).join(","));

const names = ["omar", "Sara", "ali"];
console.log(names.sort().join(","));
console.log(names.sort((a, b) => a.localeCompare(b, "en")).join(","));`,
    },
    output: "1,100,25,9\n1,9,25,100\nSara,ali,omar\nali,omar,Sara",
    answer: {
      short: {
        ar: "بدون دالة مقارنة، `sort` يحوّل كل العناصر إلى نصوص ويرتبها حرفًا حرفًا. لذلك `\"100\"` يأتي قبل `\"25\"` لأن `\"1\"` قبل `\"2\"`. لترتيب الأرقام نمرر `(a, b) => a - b`: إذا كانت النتيجة سالبة يأتي `a` أولًا. وللنصوص نستخدم `localeCompare` حتى لا تأتي الحروف الكبيرة قبل الصغيرة.",
        en: "Without a compare function, `sort` turns every item into a string and orders them character by character. So `\"100\"` comes before `\"25\"`, because `\"1\"` comes before `\"2\"`. To sort numbers, pass `(a, b) => a - b`: a negative result puts `a` first. For text, use `localeCompare`, so capital letters do not all come before lowercase ones.",
      },
      deep: {
        ar: "دالة المقارنة ترجع رقمًا: سالب يعني `a` قبل `b`، وموجب يعني `b` قبل `a`، وصفر يعني لا تغيّر ترتيبهما. والترتيب في JavaScript مستقر (stable) منذ ES2019، أي أن العناصر المتساوية تبقى بترتيبها الأصلي.\n\nالترتيب الافتراضي للنصوص يعتمد على أرقام الحروف في UTF-16، وفيها كل الحروف الكبيرة قبل الصغيرة. لهذا جاءت `\"Sara\"` أولًا. `localeCompare` يرتب حسب قواعد اللغة.\n\nللترتيب حسب خاصية: `users.toSorted((a, b) => a.age - b.age)`.",
        en: "The compare function returns a number: negative means `a` before `b`, positive means `b` before `a`, and zero means keep their order. Sorting in JavaScript has been stable since ES2019, so equal items keep their original order.\n\nThe default order for strings follows UTF-16 code units, where every capital letter comes before every lowercase one. That is why `\"Sara\"` came first. `localeCompare` sorts by the rules of the language.\n\nTo sort by a property: `users.toSorted((a, b) => a.age - b.age)`.",
      },
      mistake: {
        ar: "كتابة دالة مقارنة ترجع `boolean` مثل `(a, b) => a > b`. القيمة `true` تتحول إلى `1` و`false` إلى `0`، فلا يوجد رقم سالب أبدًا، والنتيجة ترتيب غير صحيح يختلف بين المتصفحات.",
        en: "Writing a compare function that returns a `boolean`, like `(a, b) => a > b`. `true` becomes `1` and `false` becomes `0`, so there is never a negative number, and the result is a wrong order that can differ between browsers.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare",
    ],
  },
  {
    id: "js-reduce",
    topic: "copying-arrays",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ولماذا يفشل `reduce` على المصفوفة الفارغة في حالة ولا يفشل في الأخرى؟",
      en: "What does this code print? And why does `reduce` fail on the empty array in one case but not the other?",
    },
    code: {
      language: "js",
      source: `const cart = [
  { name: "book", price: 50, qty: 2 },
  { name: "pen", price: 5, qty: 10 },
];

const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
console.log(total);

const qtyByName = cart.reduce((result, item) => {
  result[item.name] = item.qty;
  return result;
}, {});
console.log(JSON.stringify(qtyByName));

try {
  [].reduce((a, b) => a + b);
} catch (error) {
  console.log(error.name);
}
console.log([].reduce((a, b) => a + b, 0));`,
    },
    output: '150\n{"book":2,"pen":10}\nTypeError\n0',
    answer: {
      short: {
        ar: "`reduce` تمر على العناصر وتحمل قيمة متراكمة (accumulator)، وما ترجعه الدالة يصبح الـ accumulator للعنصر التالي. المعامل الثاني هو القيمة الأولى. بدونه تبدأ `reduce` من أول عنصر، فإذا كانت المصفوفة فارغة لا توجد قيمة للبداية فيحدث `TypeError`. لذلك أمرر القيمة الأولى دائمًا.",
        en: "`reduce` walks through the items carrying an accumulator, and whatever the callback returns becomes the accumulator for the next item. The second argument is the starting value. Without it, `reduce` starts from the first item, so on an empty array there is nothing to start from and it throws a `TypeError`. That is why I always pass a starting value.",
      },
      deep: {
        ar: "في المثال الأول البداية `0`، فالنتيجة `0 + 100 + 50 = 150`. في الثاني البداية كائن فارغ، ونضيف إليه مفتاحًا لكل عنصر. يجب أن ترجع الدالة الـ accumulator في كل مرة، وإلا يصبح `undefined` في الخطوة التالية.\n\nالقيمة الأولى تحدد أيضًا نوع النتيجة. بدونها، لو كانت العناصر كائنات، سيبدأ الـ accumulator بكائن وليس رقمًا، فتظهر نتيجة مثل `\"[object Object]50\"`.\n\n`reduce` قوية، لكن `map` أو `filter` أو حلقة `for...of` غالبًا أوضح للقارئ.",
        en: "In the first example the start is `0`, so the result is `0 + 100 + 50 = 150`. In the second, the start is an empty object and we add a key for each item. The callback must return the accumulator every time; otherwise it becomes `undefined` in the next step.\n\nThe starting value also decides the type of the result. Without it, if the items are objects, the accumulator starts as an object rather than a number, and you get something like `\"[object Object]50\"`.\n\n`reduce` is powerful, but `map`, `filter` or a `for...of` loop is often clearer to the reader.",
      },
      mistake: {
        ar: "نسيان `return` داخل دالة بأقواس معقوصة: `(acc, item) => { acc[item.id] = item; }`. الدالة ترجع `undefined`، فيفشل العنصر التالي بـ `TypeError` عند محاولة الكتابة في `undefined`.",
        en: "Forgetting `return` in a callback with braces: `(acc, item) => { acc[item.id] = item; }`. The callback returns `undefined`, so the next item fails with a `TypeError` when it tries to write to `undefined`.",
      },
    },
    sources: ["https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce"],
  },
  {
    id: "js-map-parseint",
    topic: "copying-arrays",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ لماذا يعطي `map(parseInt)` النتيجة `NaN`، وماذا ترجع `forEach`؟",
      en: "What does this code print? Why does `map(parseInt)` give `NaN`, and what does `forEach` return?",
    },
    code: {
      language: "js",
      source: `console.log(["1", "2", "3"].map(parseInt).join(","));
console.log(["1", "2", "3"].map(Number).join(","));
console.log(["1", "2", "3"].map((text) => parseInt(text, 10)).join(","));

const result = [1, 2, 3].forEach((n) => n * 2);
console.log(result);`,
    },
    output: "1,NaN,NaN\n1,2,3\n1,2,3\nundefined",
    answer: {
      short: {
        ar: "`map` تستدعي الدالة بثلاثة معاملات: العنصر، ثم رقمه (index)، ثم المصفوفة. و`parseInt` تأخذ معاملًا ثانيًا هو أساس العد (radix). فيصبح الاستدعاء `parseInt(\"2\", 1)` و`parseInt(\"3\", 2)`، وكلاهما غير صالح فيعطي `NaN`. الحل: `map(Number)` أو `map(text => parseInt(text, 10))`. و`forEach` لا ترجع شيئًا، أي `undefined`.",
        en: "`map` calls the callback with three arguments: the item, its index, and the array. `parseInt` takes a second argument, the radix. So the calls become `parseInt(\"2\", 1)` and `parseInt(\"3\", 2)`, both invalid, giving `NaN`. The fix is `map(Number)` or `map(text => parseInt(text, 10))`. And `forEach` returns nothing, that is `undefined`.",
      },
      deep: {
        ar: "أول استدعاء هو `parseInt(\"1\", 0)`، والأساس `0` معناه «استنتج الأساس»، فيقرأ `1` في النظام العشري. الأساس `1` غير موجود فيعطي `NaN`. وفي النظام الثنائي لا يوجد الرقم `3`، فيعطي `NaN` أيضًا.\n\nالدرس العام: تمرير دالة مباشرة إلى `map` آمن فقط إذا كانت الدالة تتجاهل المعاملات الإضافية. `Number` تأخذ معاملًا واحدًا، لذلك تعمل.\n\n`forEach` للتنفيذ فقط، مثل الطباعة أو الإرسال. إذا كنت تريد مصفوفة جديدة فاستخدم `map`.",
        en: "The first call is `parseInt(\"1\", 0)`, and a radix of `0` means \"work it out\", so it reads `1` in base 10. A radix of `1` does not exist, so `NaN`. And base 2 has no digit `3`, so `NaN` again.\n\nThe general lesson: passing a function straight to `map` is safe only if the function ignores the extra arguments. `Number` takes one argument, which is why it works.\n\n`forEach` is for side effects only, like logging or sending. If you want a new array, use `map`.",
      },
      mistake: {
        ar: "استخدام `forEach` ثم محاولة استخدام نتيجته كمصفوفة، أو استخدام `map` فقط للمرور على العناصر بدون استخدام المصفوفة التي ترجعها. اختر الدالة حسب ما تحتاجه: قيمة جديدة أم تنفيذ فقط.",
        en: "Using `forEach` and then trying to use its result as an array, or using `map` just to loop, ignoring the array it returns. Choose by what you need: a new value, or only side effects.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach",
    ],
  },
];
