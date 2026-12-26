import type { Question } from "../types";

// Station: Scope and closures. Written for CodeMap; every `output` is checked by running the code.

export const closures: Question[] = [
  {
    id: "js-closures-loop",
    topic: "closures",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ولماذا تختلف الحلقة الأولى عن الثانية؟",
      en: "What does this code print? And why does the first loop behave differently from the second?",
    },
    code: {
      language: "js",
      source: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("var:", i), 0);
}

for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log("let:", j), 0);
}`,
    },
    output: "var: 3\nvar: 3\nvar: 3\nlet: 0\nlet: 1\nlet: 2",
    answer: {
      short: {
        ar: "كل دالة داخل `setTimeout` هي closure: تتذكر المتغير نفسه، وليس قيمته وقت إنشائها. مع `var` يوجد متغير `i` واحد للحلقة كلها، وعندما تعمل الدوال تكون قيمته قد وصلت إلى `3`. مع `let` تنشئ كل دورة متغيرًا جديدًا، فتتذكر كل دالة قيمتها.",
        en: "Each function passed to `setTimeout` is a closure: it remembers the variable itself, not its value at the time it was created. With `var` there is one `i` for the whole loop, and by the time the functions run it has reached `3`. With `let` each iteration creates a new variable, so each function remembers its own value.",
      },
      deep: {
        ar: "نطاق `var` هو الدالة كلها (function scope)، أما نطاق `let` فهو الكتلة (block scope). والحلقة `for` مع `let` تنشئ نسخة جديدة من `j` في كل دورة.\n\nالدوال لا تعمل أثناء الحلقة. `setTimeout` يؤجلها حتى ينتهي الكود الحالي كله، وعندها تكون الحلقة الأولى قد رفعت `i` إلى `3`. والـ closure يحمل مرجعًا للمتغير، لذلك ترى الدوال الثلاث آخر قيمة له.",
        en: "A `var` is scoped to the whole function (function scope); a `let` is scoped to the block (block scope). A `for` loop with `let` creates a fresh copy of `j` on every iteration.\n\nThe functions do not run during the loop. `setTimeout` delays them until all the current code has finished, and by then the first loop has pushed `i` to `3`. A closure holds a reference to the variable, so all three functions see its last value.",
      },
      mistake: {
        ar: "القول إن `setTimeout` مع `0` يعمل فورًا. هو ينتظر حتى ينتهي الكود الحالي، ولهذا تنتهي الحلقة قبل أن تطبع أي دالة. والخطأ الثاني هو الظن أن الـ closure ينسخ القيمة؛ هو يحتفظ بالمتغير نفسه.",
        en: "Saying that `setTimeout` with `0` runs immediately. It waits until the current code has finished, which is why the loop ends before any function prints. The second mistake is thinking a closure copies the value; it keeps the variable itself.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let",
    ],
  },
  {
    id: "js-hoisting-tdz",
    topic: "closures",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ اشرح ما يحدث لكل تعريف قبل أن يصل إليه التنفيذ.",
      en: "What does this code print? Explain what happens to each declaration before the code reaches it.",
    },
    code: {
      language: "js",
      source: `console.log(typeof hello);
console.log(city);
var city = "Cairo";

try {
  console.log(age);
} catch (error) {
  console.log(error.name);
}
let age = 30;

try {
  greet();
} catch (error) {
  console.log(error.name);
}
var greet = function () {};

function hello() {}`,
    },
    output: "function\nundefined\nReferenceError\nTypeError",
    answer: {
      short: {
        ar: "قبل التنفيذ تسجّل JavaScript كل التعريفات في النطاق، وهذا ما يسمى hoisting. الـ function declaration تُجهَّز كاملة، فيمكن استدعاؤها قبل سطرها. الـ `var` يوجد من البداية لكن قيمته `undefined`. أما `let` و`const` فموجودان لكن لا يمكن لمسهما قبل سطر التعريف، وهذه هي الـ TDZ، فيحدث `ReferenceError`.",
        en: "Before running, JavaScript registers every declaration in the scope; that is hoisting. A function declaration is set up completely, so you can call it before its line. A `var` exists from the start but holds `undefined`. `let` and `const` exist too, but you cannot touch them before their line, the temporal dead zone, so you get a `ReferenceError`.",
      },
      deep: {
        ar: "`greet` معرّف بـ `var`، فقيمته `undefined` حتى يصل التنفيذ إلى سطر الإسناد. لذلك `greet()` يعطي `TypeError` (القيمة ليست دالة)، وليس `ReferenceError`. الدالة المكتوبة كـ function expression تتبع قواعد المتغير الذي يحملها.\n\nالـ TDZ تبدأ من أول النطاق وتنتهي عند سطر `let age`. وجودها مقصود: الوصول إلى متغير قبل تعريفه غالبًا خطأ، فمن الأفضل أن يظهر فورًا بدل أن يمر بقيمة `undefined`.",
        en: "`greet` is declared with `var`, so it holds `undefined` until the code reaches the assignment. That is why `greet()` throws a `TypeError` (the value is not a function), not a `ReferenceError`. A function written as a function expression follows the rules of the variable that holds it.\n\nThe temporal dead zone runs from the start of the scope to the `let age` line. It exists on purpose: reading a variable before its declaration is usually a bug, so it is better to fail right away than to continue with `undefined`.",
      },
      mistake: {
        ar: "القول إن `let` و`const` لا يحدث لهما hoisting. هما يُسجَّلان أيضًا، والدليل أن متغيرًا خارجيًا بنفس الاسم لا يمكن قراءته داخل الكتلة قبل سطر `let`، فيحدث `ReferenceError` بدل قراءة المتغير الخارجي.",
        en: "Saying that `let` and `const` are not hoisted. They are registered too: an outer variable with the same name cannot be read inside the block before the `let` line; you get a `ReferenceError` instead of the outer value.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Glossary/Hoisting",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz",
    ],
  },
  {
    id: "js-counter-closure",
    topic: "closures",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ولماذا لا يشارك العدّادان نفس القيمة؟",
      en: "What does this code print? And why do the two counters not share the same value?",
    },
    code: {
      language: "js",
      source: `function createCounter() {
  let count = 0;
  return {
    increment() {
      count += 1;
      return count;
    },
    get() {
      return count;
    },
  };
}

const first = createCounter();
const second = createCounter();

first.increment();
first.increment();
second.increment();

console.log(first.get());
console.log(second.get());
console.log(first.count);`,
    },
    output: "2\n1\nundefined",
    answer: {
      short: {
        ar: "كل استدعاء لـ `createCounter` ينشئ نطاقًا جديدًا فيه `count` خاص به. الدوال المرجعة closures تتذكر هذا النطاق، لذلك لكل عدّاد قيمته. و`first.count` يعطي `undefined` لأن `count` ليس خاصية في الكائن؛ هو متغير مخفي لا يصل إليه إلا `increment` و`get`. هكذا نصنع private state بالـ closures.",
        en: "Each call to `createCounter` creates a new scope with its own `count`. The returned functions are closures that remember that scope, so each counter has its own value. `first.count` is `undefined` because `count` is not a property of the object; it is a hidden variable that only `increment` and `get` can reach. That is how closures give you private state.",
      },
      deep: {
        ar: "عادةً تختفي المتغيرات المحلية عندما تنتهي الدالة. لكن إذا خرجت من الدالة دالة أخرى تستخدم هذه المتغيرات، يبقى النطاق موجودًا ما دامت الدالة الخارجة موجودة.\n\nهذا النمط أساس أشياء كثيرة: الـ module pattern، ودوال مثل `once` و`debounce` و`memoize`، والـ hooks في React. اليوم يمكن أيضًا استخدام الحقول الخاصة في الـ class مثل `#count`، لكن الـ closure ما زال الأبسط لدالة صغيرة.",
        en: "Local variables normally disappear when a function ends. But if another function that uses them leaves the function, the scope stays alive as long as that function does.\n\nThis pattern underlies many things: the module pattern, functions like `once`, `debounce` and `memoize`, and React hooks. Today you can also use private class fields like `#count`, but a closure is still the simplest choice for a small function.",
      },
      mistake: {
        ar: "الظن أن العدّادين يشتركان في `count` لأنهما من نفس الدالة. كل استدعاء ينشئ متغيرًا جديدًا. لكن لو كان `count` معرّفًا خارج `createCounter` لاشتركا فيه فعلًا.",
        en: "Thinking the two counters share `count` because they come from the same function. Every call creates a new variable. If `count` were declared outside `createCounter`, though, they really would share it.",
      },
    },
    sources: ["https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures"],
  },
  {
    id: "js-var-let-const",
    topic: "closures",
    level: "junior",
    prompt: {
      ar: "ما الفرق بين `var` و`let` و`const`؟ ماذا يطبع هذا الكود؟",
      en: "What is the difference between `var`, `let` and `const`? What does this code print?",
    },
    code: {
      language: "js",
      source: `if (true) {
  var a = 1;
  let b = 2;
}
console.log(a);
console.log(typeof b);

const user = { name: "Sara" };
user.name = "Omar";
console.log(user.name);

try {
  user = { name: "Lina" };
} catch (error) {
  console.log(error.name);
}`,
    },
    output: "1\nundefined\nOmar\nTypeError",
    answer: {
      short: {
        ar: "`var` نطاقه الدالة كلها، فيخرج من الكتلة `if`. أما `let` و`const` فنطاقهما الكتلة فقط. و`const` تمنع إعادة الإسناد للمتغير، لكنها لا تجمّد الكائن: يمكن تغيير `user.name`، لكن `user = ...` يعطي `TypeError`. أستخدم `const` افتراضيًا، و`let` عندما أحتاج تغيير المتغير، ولا أستخدم `var`.",
        en: "`var` is scoped to the whole function, so it leaks out of the `if` block. `let` and `const` are scoped to the block. `const` stops you from reassigning the variable, but it does not freeze the object: you can change `user.name`, but `user = ...` throws a `TypeError`. I use `const` by default, `let` when the variable must change, and never `var`.",
      },
      deep: {
        ar: "`typeof b` يعطي `\"undefined\"` لأن `b` غير موجود خارج الكتلة، و`typeof` هو العملية الوحيدة التي لا تعطي خطأ مع متغير غير معرّف.\n\nفروق أخرى: يمكن تعريف `var` بنفس الاسم مرتين بدون خطأ، أما `let` فلا. و`var` في أعلى السكريبت يصبح خاصية في `window`.\n\nلجعل الكائن غير قابل للتعديل نستخدم `Object.freeze`، وهو تجميد سطحي: الكائنات الداخلية تبقى قابلة للتعديل.",
        en: "`typeof b` gives `\"undefined\"` because `b` does not exist outside the block, and `typeof` is the one operation that does not throw on an undeclared variable.\n\nOther differences: you can declare a `var` with the same name twice without an error, but not a `let`. And a `var` at the top of a script becomes a property of `window`.\n\nTo make an object unchangeable, use `Object.freeze`, which is shallow: nested objects can still be changed.",
      },
      mistake: {
        ar: "القول إن `const` تعني أن القيمة ثابتة لا تتغير. هي تعني أن المتغير لا يشير إلى شيء آخر. محتوى الكائن أو المصفوفة يمكن تغييره، مثل `list.push(4)` مع `const list`.",
        en: "Saying `const` means the value can never change. It means the variable cannot point to something else. The content of an object or array can still change, like `list.push(4)` on a `const list`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var",
    ],
  },
  {
    id: "js-curry",
    topic: "closures",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ اشرح كيف تعمل الدالة `curry`، ومتى تفشل.",
      en: "What does this code print? Explain how the `curry` function works, and when it fails.",
    },
    code: {
      language: "js",
      source: `function multiply(a) {
  return function (b) {
    return a * b;
  };
}

const double = multiply(2);
console.log(double(5));
console.log(multiply(4)(10));

function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn(...args);
    return (...more) => curried(...args, ...more);
  };
}

const add3 = curry((a, b, c) => a + b + c);
console.log(add3(1)(2)(3));
console.log(add3(1, 2)(3));
console.log(add3(1)(2, 3));`,
    },
    output: "10\n40\n6\n6\n6",
    answer: {
      short: {
        ar: "`multiply(2)` ترجع دالة تتذكر `a = 2`؛ هذا partial application. والـ `curry` تحوّل دالة تأخذ عدة معاملات إلى سلسلة دوال. هي تجمع المعاملات في closure، وعندما يصل عددها إلى `fn.length` تستدعي الدالة الأصلية. لذلك تعمل مع أي تقسيم للمعاملات.",
        en: "`multiply(2)` returns a function that remembers `a = 2`; that is partial application. `curry` turns a function with several parameters into a chain of functions. It collects arguments in a closure, and once it has `fn.length` of them it calls the original function. That is why any split of the arguments works.",
      },
      deep: {
        ar: "كل استدعاء لـ `curried` بعدد معاملات أقل من المطلوب يرجع arrow function جديدة. هذه الدالة تتذكر `args` الحالية، وعند استدعائها تضيف المعاملات الجديدة وتعيد المحاولة.\n\n`fn.length` هو عدد المعاملات المعلنة في الدالة. لكنه يتوقف عند أول معامل له قيمة افتراضية، ولا يحسب `...rest`. لذلك `curry((a, b = 1) => ...)` يرى `length` يساوي `1`، فيستدعي الدالة بعد أول معامل.\n\nالفائدة العملية: إنشاء دوال جاهزة من دالة عامة، مثل `const logError = log(\"error\")`.",
        en: "Every call to `curried` with fewer arguments than needed returns a new arrow function. That function remembers the current `args`; when called, it adds the new arguments and tries again.\n\n`fn.length` is the number of declared parameters. But it stops at the first parameter with a default value and does not count `...rest`. So `curry((a, b = 1) => ...)` sees a `length` of `1` and calls the function after the first argument.\n\nThe practical use: building ready-made functions from a general one, like `const logError = log(\"error\")`.",
      },
      mistake: {
        ar: "الخلط بين currying والـ partial application. الـ partial application تثبّت بعض المعاملات وترجع دالة للباقي. الـ currying تحوّل الدالة بحيث يمكن تمرير المعاملات على دفعات، دفعة في كل استدعاء.",
        en: "Mixing up currying and partial application. Partial application fixes some arguments and returns a function for the rest. Currying transforms the function so the arguments can be passed in batches, one batch per call.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/length",
    ],
  },
];
