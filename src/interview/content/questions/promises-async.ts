import type { Question } from "../types";

// Station: Promises and async/await. Written for CodeMap; every `output` is checked by running the code.

export const promisesAsync: Question[] = [
  {
    id: "js-promise-chain-errors",
    topic: "promises-async",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ اشرح كيف ينتقل الخطأ في السلسلة، وماذا يحدث بعد `catch`.",
      en: "What does this code print? Explain how the error travels through the chain, and what happens after `catch`.",
    },
    code: {
      language: "js",
      source: `Promise.resolve(1)
  .then((value) => {
    console.log("then 1:", value);
    throw new Error("broken");
  })
  .then(() => console.log("then 2"))
  .catch((error) => {
    console.log("catch:", error.message);
    return "recovered";
  })
  .then((value) => console.log("then 3:", value))
  .finally(() => console.log("finally"));`,
    },
    output: "then 1: 1\ncatch: broken\nthen 3: recovered\nfinally",
    answer: {
      short: {
        ar: "عندما يرمي `then` خطأ، يصبح الـ promise الذي يرجعه rejected، فتتخطى السلسلة كل `then` بعده حتى تصل إلى أول `catch`. لذلك لا يظهر `then 2`. والـ `catch` يعالج الخطأ، وما يرجعه يصبح قيمة عادية تكمل بها السلسلة، فيستلم `then 3` النص `\"recovered\"`. و`finally` يعمل في الحالتين.",
        en: "When a `then` throws, the promise it returns is rejected, so the chain skips every `then` after it until the first `catch`. That is why `then 2` never appears. The `catch` handles the error, and whatever it returns becomes a normal value that continues the chain, so `then 3` receives `\"recovered\"`. `finally` runs either way.",
      },
      deep: {
        ar: "كل خطوة في السلسلة ترجع promise جديدًا. إذا أرجعت الخطوة قيمة يتحقق بها، وإذا رمت خطأ يُرفض به. و`then` بدون دالة للخطأ تمرر الرفض كما هو إلى الخطوة التالية.\n\n`catch` في الحقيقة هو `then(undefined, onRejected)`. إذا أردت أن يستمر الخطأ بعد تسجيله، فارمه مرة أخرى داخل `catch`.\n\n`finally` لا يستلم قيمة، وما يرجعه يُتجاهل، إلا إذا رمى خطأ. لذلك يناسب التنظيف، مثل إخفاء مؤشر التحميل.",
        en: "Every step in the chain returns a new promise. If the step returns a value, that promise is fulfilled with it; if it throws, the promise is rejected with the error. A `then` without an error handler passes the rejection unchanged to the next step.\n\n`catch` is really `then(undefined, onRejected)`. If you want the error to keep going after logging it, throw it again inside the `catch`.\n\n`finally` receives no value, and what it returns is ignored unless it throws. That makes it right for cleanup, such as hiding a loading spinner.",
      },
      mistake: {
        ar: "وضع `catch` في وسط السلسلة والظن أنه يوقفها. بعد `catch` تستمر السلسلة كأن شيئًا لم يحدث، فقد تعمل خطوات تعتمد على بيانات لم تصل. ضع `catch` في النهاية، أو ارمِ الخطأ مرة أخرى.",
        en: "Putting a `catch` in the middle of a chain and thinking it stops the chain. After a `catch` the chain carries on as if nothing happened, so later steps may run on data that never arrived. Put the `catch` at the end, or rethrow.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally",
    ],
  },
  {
    id: "js-async-returns-promise",
    topic: "promises-async",
    level: "junior",
    prompt: {
      ar: "في هذا الكود خطأ. ماذا يطبع؟ لماذا `user.name` تعطي `undefined` رغم أن الدالة ترجع كائنًا فيه `name`؟",
      en: "This code has a bug. What does it print? Why is `user.name` `undefined` when the function returns an object with a `name`?",
    },
    code: {
      language: "js",
      source: `async function getUser() {
  return { name: "Sara" };
}

const user = getUser();
console.log(user instanceof Promise);
console.log(user.name);

async function main() {
  const realUser = await getUser();
  console.log(realUser.name);
}

main();
console.log("after main");`,
    },
    output: "true\nundefined\nafter main\nSara",
    answer: {
      short: {
        ar: "الدالة `async` ترجع دائمًا promise، حتى لو كتبنا `return` لقيمة عادية. لذلك `user` هو promise وليس الكائن، و`user.name` غير موجودة. للحصول على القيمة نستخدم `await` داخل دالة `async`، أو `then`. ولاحظ أن `main()` لا توقف باقي الكود: `after main` يظهر قبل `Sara`.",
        en: "An `async` function always returns a promise, even when it returns a plain value. So `user` is a promise, not the object, and `user.name` does not exist. To get the value, use `await` inside an `async` function, or `then`. And notice that `main()` does not pause the rest of the code: `after main` appears before `Sara`.",
      },
      deep: {
        ar: "`return value` داخل `async function` يعني «حقق الـ promise بهذه القيمة». و`throw` يعني «ارفضه بهذا الخطأ».\n\n`await` يوقف الدالة `async` فقط، وليس البرنامج كله. عند أول `await` ترجع `main` إلى من استدعاها، فيكمل الكود بعدها. وعندما يتحقق الـ promise تكمل `main` من نفس المكان كـ microtask.\n\nفي الـ modules يمكن استخدام `await` في أعلى الملف مباشرة (top-level await).",
        en: "`return value` inside an `async function` means \"fulfil the promise with this value\". `throw` means \"reject it with this error\".\n\n`await` pauses only the `async` function, not the whole program. At the first `await`, `main` returns to its caller, and the code after it continues. When the promise is fulfilled, `main` resumes from the same spot as a microtask.\n\nIn modules you can use `await` directly at the top of the file (top-level await).",
      },
      mistake: {
        ar: "نسيان `await` قبل دالة `async` داخل `if`: الشرط `if (isAllowed())` يكون دائمًا صحيحًا، لأن الـ promise كائن، والكائن truthy حتى لو كانت النتيجة `false`.",
        en: "Forgetting `await` before an `async` function inside an `if`: `if (isAllowed())` is always true, because a promise is an object, and objects are truthy even when the result will be `false`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await",
    ],
  },
  {
    id: "js-sequential-vs-parallel",
    topic: "promises-async",
    level: "mid",
    prompt: {
      ar: "قارن بين الدالتين. بأي ترتيب تظهر الرسائل؟ ومتى تختار `Promise.all` بدل `await` بعد `await`؟",
      en: "Compare the two functions. In what order do the messages appear? And when do you choose `Promise.all` over one `await` after another?",
    },
    code: {
      language: "js",
      source: `function task(name, ms) {
  console.log("start", name);
  return new Promise((resolve) =>
    setTimeout(() => {
      console.log("end", name);
      resolve(name);
    }, ms)
  );
}

async function sequential() {
  await task("A", 20);
  await task("B", 10);
}

async function parallel() {
  const results = await Promise.all([task("C", 20), task("D", 10)]);
  console.log("results", results.join(","));
}

sequential().then(parallel);`,
    },
    output: "start A\nend A\nstart B\nend B\nstart C\nstart D\nend D\nend C\nresults C,D",
    answer: {
      short: {
        ar: "في `sequential` لا تبدأ `B` إلا بعد انتهاء `A`، فالمدة الكلية مجموع المدتين. في `parallel` نبدأ المهمتين معًا ثم ننتظرهما، فالمدة هي مدة الأطول فقط. و`Promise.all` يرجع النتائج بترتيب المصفوفة وليس بترتيب الانتهاء، لذلك النتيجة `C,D` رغم أن `D` انتهت أولًا. أختار التوازي عندما لا تعتمد مهمة على نتيجة الأخرى.",
        en: "In `sequential`, `B` does not start until `A` has finished, so the total time is the sum of both. In `parallel`, both tasks start together and we wait for both, so it takes only as long as the slowest. `Promise.all` returns results in array order, not finishing order, which is why we get `C,D` even though `D` finished first. I go parallel when no task needs another's result.",
      },
      deep: {
        ar: "المهمة تبدأ لحظة استدعاء الدالة التي تنشئ الـ promise، وليس عند `await`. لذلك في `parallel` يظهر `start C` و`start D` معًا قبل أي انتظار.\n\nالتوازي ليس مجانيًا: إرسال مئة طلب في نفس اللحظة قد يُبطئ الخادم أو يتجاوز حدوده. الحل الوسط هو تحديد عدد المهام التي تعمل معًا (concurrency limit).\n\nومع `Promise.all` إذا فشلت مهمة واحدة يُرفض الكل فورًا، لكن المهام الأخرى لا تتوقف، فهي بدأت بالفعل.",
        en: "A task starts the moment you call the function that creates the promise, not at the `await`. That is why `parallel` logs `start C` and `start D` together, before any waiting.\n\nParallel is not free: sending a hundred requests at the same moment can slow the server down or hit its limits. The middle ground is limiting how many tasks run at once (a concurrency limit).\n\nWith `Promise.all`, if one task fails, the whole thing is rejected at once, but the other tasks do not stop; they have already started.",
      },
      mistake: {
        ar: "كتابة `await` داخل حلقة لطلبات مستقلة، مثل جلب بيانات عشرة مستخدمين واحدًا بعد الآخر. الصفحة تنتظر عشرة أضعاف الوقت بدون سبب.",
        en: "Writing `await` inside a loop for independent requests, like fetching ten users one after another. The page waits ten times as long for no reason.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await",
    ],
  },
  {
    id: "js-all-vs-allsettled",
    topic: "promises-async",
    level: "mid",
    prompt: {
      ar: "ما الفرق بين `Promise.all` و`Promise.allSettled` عندما يفشل promise واحد؟ ماذا يطبع هذا الكود؟",
      en: "What is the difference between `Promise.all` and `Promise.allSettled` when one promise fails? What does this code print?",
    },
    code: {
      language: "js",
      source: `const ok = (value) => Promise.resolve(value);
const fail = (message) => Promise.reject(new Error(message));

async function main() {
  try {
    const values = await Promise.all([ok(1), fail("network"), ok(3)]);
    console.log("all:", values.join(","));
  } catch (error) {
    console.log("all failed:", error.message);
  }

  const results = await Promise.allSettled([ok(1), fail("network"), ok(3)]);
  for (const result of results) {
    console.log(result.status, result.status === "fulfilled" ? result.value : result.reason.message);
  }
}

main();`,
    },
    output: "all failed: network\nfulfilled 1\nrejected network\nfulfilled 3",
    answer: {
      short: {
        ar: "`Promise.all` يُرفض فورًا عند أول فشل، ونفقد نتائج الناجحين. يناسب الحالات التي تحتاج فيها كل النتائج، وإلا فلا فائدة. أما `Promise.allSettled` فينتظر الجميع ولا يُرفض أبدًا، ويرجع لكل promise كائنًا فيه `status`، و`value` أو `reason`. يناسب الحالات التي يكفي فيها جزء من النتائج، مثل عرض ما نجح وتسجيل ما فشل.",
        en: "`Promise.all` rejects at the first failure, and you lose the successful results. It fits cases where you need every result or nothing is useful. `Promise.allSettled` waits for all of them and never rejects; it returns one object per promise with a `status` and either a `value` or a `reason`. It fits cases where part of the results is enough, like showing what worked and logging what failed.",
      },
      deep: {
        ar: "هناك أيضًا `Promise.race` و`Promise.any`. `race` يأخذ نتيجة أول promise يستقر، نجاحًا أو فشلًا، ويُستخدم مثلًا لعمل timeout. و`any` يأخذ أول نجاح، ولا يُرفض إلا إذا فشل الجميع، وعندها يرمي `AggregateError`.\n\nكلها تأخذ promises بدأت بالفعل. لا أحد منها يلغي المهام الأخرى؛ لإلغاء طلب `fetch` فعلًا نستخدم `AbortController`.",
        en: "There are also `Promise.race` and `Promise.any`. `race` takes the result of the first promise to settle, success or failure; it is used for things like a timeout. `any` takes the first success and rejects only if every promise fails, with an `AggregateError`.\n\nThey all take promises that have already started. None of them cancels the others; to really cancel a `fetch` request, use an `AbortController`.",
      },
      mistake: {
        ar: "استخدام `Promise.all` لتحميل أجزاء مستقلة في لوحة تحكم. إذا فشل جزء واحد يختفي كل شيء، بينما كان من الأفضل عرض الأجزاء الناجحة مع رسالة خطأ للجزء الفاشل.",
        en: "Using `Promise.all` to load independent parts of a dashboard. If one part fails, everything disappears, when it would be better to show the parts that worked and an error for the one that failed.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any",
    ],
  },
  {
    id: "js-foreach-async",
    topic: "promises-async",
    level: "junior",
    prompt: {
      ar: "في الدالة الأولى خطأ. ماذا يطبع الكود؟ لماذا يظهر `done?` قبل الحفظ، وكيف أصلحته الدالة الثانية؟",
      en: "The first function has a bug. What does the code print? Why does `done?` appear before saving, and how does the second function fix it?",
    },
    code: {
      language: "js",
      source: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function saveAll(ids) {
  ids.forEach(async (id) => {
    await wait(10);
    console.log("saved", id);
  });
  console.log("done?");
}

async function saveAllFixed(ids) {
  for (const id of ids) {
    await wait(10);
    console.log("saved", id);
  }
  console.log("done");
}

saveAll([1, 2]).then(() => saveAllFixed([3, 4]));`,
    },
    output: "done?\nsaved 1\nsaved 2\nsaved 3\nsaved 4\ndone",
    answer: {
      short: {
        ar: "`forEach` لا تنتظر الـ promises. هي تستدعي الدالة `async` لكل عنصر وتتجاهل الـ promise الذي ترجعه، ثم تنتهي فورًا. لذلك يظهر `done?` قبل الحفظ، وتعتبر `saveAll` نفسها منتهية والحفظ ما زال يعمل. الحل `for...of` مع `await` للتنفيذ بالترتيب، أو `await Promise.all(ids.map(...))` للتنفيذ بالتوازي.",
        en: "`forEach` does not wait for promises. It calls the `async` callback for each item, ignores the promise it returns, and finishes at once. That is why `done?` appears before any saving, and `saveAll` counts as finished while saving is still going on. The fix is `for...of` with `await` to run in order, or `await Promise.all(ids.map(...))` to run in parallel.",
      },
      deep: {
        ar: "`await` داخل الـ callback يوقف الـ callback فقط، وليس `saveAll`. و`forEach` ترجع `undefined` دائمًا، فلا يوجد شيء يمكن انتظاره.\n\nالمشكلة الأخطر: الأخطاء داخل هذه الـ callbacks لا تصل إلى من استدعى `saveAll`، فتظهر كـ unhandled rejection، ولا يلتقطها `try/catch` حول الاستدعاء.\n\nنفس المشكلة مع `map` بدون `Promise.all`: تحصل على مصفوفة promises، وليس على النتائج.",
        en: "The `await` inside the callback pauses only the callback, not `saveAll`. And `forEach` always returns `undefined`, so there is nothing to wait for.\n\nThe worse problem: errors inside those callbacks never reach the caller of `saveAll`, so they surface as unhandled rejections, and a `try/catch` around the call does not catch them.\n\nThe same goes for `map` without `Promise.all`: you get an array of promises, not the results.",
      },
      mistake: {
        ar: "إضافة `await` قبل `ids.forEach(...)` والظن أن هذا يحل المشكلة. `forEach` ترجع `undefined`، و`await undefined` لا تنتظر أي شيء.",
        en: "Adding `await` before `ids.forEach(...)` and thinking that fixes it. `forEach` returns `undefined`, and `await undefined` waits for nothing.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of",
    ],
  },
];
