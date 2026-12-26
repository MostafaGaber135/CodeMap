import type { Question } from "../types";

// Station: Event loop. Written for CodeMap; every `output` is checked by running the code.

export const eventLoop: Question[] = [
  {
    id: "js-event-loop-order",
    topic: "event-loop",
    level: "mid",
    prompt: {
      ar: "بأي ترتيب تظهر الأرقام؟ اشرح السبب خطوة بخطوة.",
      en: "In what order do the numbers appear? Explain why, step by step.",
    },
    code: {
      language: "js",
      source: `console.log("1");

setTimeout(() => console.log("2"), 0);

Promise.resolve().then(() => console.log("3"));

queueMicrotask(() => console.log("4"));

(async () => {
  console.log("5");
  await null;
  console.log("6");
})();

console.log("7");`,
    },
    output: "1\n5\n7\n3\n4\n6\n2",
    answer: {
      short: {
        ar: "الكود المتزامن يعمل أولًا: `1` ثم `5` ثم `7`. بعده تُنفَّذ كل الـ microtasks بالترتيب: `3` و`4` و`6`. وفي النهاية يأتي دور `setTimeout`، وهو macrotask، فيطبع `2`.",
        en: "Synchronous code runs first: `1`, then `5`, then `7`. Then every microtask runs in order: `3`, `4` and `6`. Finally it is the turn of `setTimeout`, which is a macrotask, so it prints `2`.",
      },
      deep: {
        ar: "الـ Event Loop ينفّذ الكود الحالي حتى نهايته، ثم يفرغ طابور الـ microtasks بالكامل قبل أن يأخذ أي مهمة من طابور الـ macrotasks.\n\n`then` و`queueMicrotask` وما بعد `await` كلها microtasks. والدالة `async` تعمل بشكل متزامن حتى أول `await`، لذلك يظهر `5` فورًا، وما بعد `await` ينتقل إلى طابور الـ microtasks.\n\nأما `setTimeout(fn, 0)` فيضع الدالة في طابور الـ macrotasks، فتنتظر حتى تنتهي كل الـ microtasks.",
        en: "The event loop runs the current code to the end, then empties the whole microtask queue before it takes any task from the macrotask queue.\n\n`then`, `queueMicrotask` and whatever comes after `await` are all microtasks. An `async` function runs synchronously until its first `await`, which is why `5` appears straight away; the rest moves to the microtask queue.\n\n`setTimeout(fn, 0)` puts the function in the macrotask queue, so it waits until every microtask has finished.",
      },
      mistake: {
        ar: "الظن أن كل ما داخل دالة `async` يعمل لاحقًا. الجزء الذي قبل أول `await` يعمل فورًا مع الكود المتزامن، ولهذا يظهر `5` قبل `7`.",
        en: "Thinking that everything inside an `async` function runs later. The part before the first `await` runs immediately with the synchronous code, which is why `5` appears before `7`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model",
      "https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide",
    ],
  },
  {
    id: "js-blocking-loop",
    topic: "event-loop",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ لماذا لا يعمل `setTimeout` بعد 0 ملي ثانية، وماذا يحدث للصفحة أثناء الحلقة؟",
      en: "What does this code print? Why does the `setTimeout` not run after 0 milliseconds, and what happens to the page during the loop?",
    },
    code: {
      language: "js",
      source: `const start = Date.now();

setTimeout(() => {
  console.log("timeout ran");
  console.log(Date.now() - start >= 50);
}, 0);

while (Date.now() - start < 50) {
  // busy for 50 milliseconds
}
console.log("loop finished");`,
    },
    output: "loop finished\ntimeout ran\ntrue",
    answer: {
      short: {
        ar: "JavaScript في الصفحة تعمل على thread واحد. الـ callback الخاص بـ `setTimeout` لا يمكن أن يقاطع كودًا يعمل؛ يدخل الطابور وينتظر حتى ينتهي الكود الحالي كله. الحلقة تشغل الـ thread لمدة 50 ملي ثانية، فيعمل الـ timeout بعدها. وطوال هذا الوقت لا تستجيب الصفحة للضغطات ولا تتحدث الشاشة.",
        en: "JavaScript on a page runs on one thread. A `setTimeout` callback cannot interrupt running code; it joins a queue and waits until all the current code has finished. The loop keeps the thread busy for 50 milliseconds, so the timeout runs after it. During that whole time the page does not respond to clicks and the screen does not update.",
      },
      deep: {
        ar: "الرقم في `setTimeout` هو أقل مدة انتظار، وليس موعدًا مضمونًا. الـ event loop يأخذ مهمة جديدة من الطابور فقط عندما يصبح الـ call stack فارغًا.\n\nالمتصفح يرسم الشاشة ويعالج الأحداث بين المهام، لذلك أي مهمة طويلة (long task، أكثر من 50 ملي ثانية تقريبًا) تجعل الواجهة تبدو متجمدة.\n\nالحلول: تقسيم العمل الكبير إلى أجزاء صغيرة بينها فرص للمتصفح، أو نقل الحساب الثقيل إلى Web Worker يعمل على thread آخر.",
        en: "The number in `setTimeout` is a minimum delay, not a guaranteed time. The event loop takes a new task from the queue only when the call stack is empty.\n\nThe browser paints and handles events between tasks, so any long task (roughly over 50 milliseconds) makes the interface feel frozen.\n\nThe fixes: split big work into small pieces with chances for the browser in between, or move heavy computation to a Web Worker, which runs on another thread.",
      },
      mistake: {
        ar: "الظن أن `async` أو `Promise` يجعل الحساب الثقيل يعمل في الخلفية. الـ promise لا ينشئ thread جديدًا؛ الحلقة الثقيلة داخل `async function` ما زالت توقف الصفحة.",
        en: "Thinking that `async` or a `Promise` makes heavy computation run in the background. A promise does not create a new thread; a heavy loop inside an `async function` still freezes the page.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model",
      "https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout",
      "https://developer.mozilla.org/en-US/docs/Glossary/Long_task",
    ],
  },
  {
    id: "js-promise-executor-sync",
    topic: "event-loop",
    level: "junior",
    prompt: {
      ar: "بأي ترتيب تظهر الأرقام؟ هل الدالة التي نمررها إلى `new Promise` تعمل فورًا أم لاحقًا؟",
      en: "In what order do the numbers appear? Does the function passed to `new Promise` run right away or later?",
    },
    code: {
      language: "js",
      source: `console.log("1");

const promise = new Promise((resolve) => {
  console.log("2");
  resolve("4");
  console.log("3");
});

promise.then((value) => console.log(value));

console.log("5");`,
    },
    output: "1\n2\n3\n5\n4",
    answer: {
      short: {
        ar: "الدالة التي نمررها إلى `new Promise`، واسمها executor، تعمل فورًا وبشكل متزامن، لذلك يظهر `2` و`3` مباشرة بعد `1`. و`resolve` لا يوقف الدالة؛ يكمل الكود بعده. أما الـ callback في `then` فيعمل دائمًا لاحقًا كـ microtask، حتى لو كان الـ promise قد تحقق بالفعل، لذلك يظهر `4` بعد `5`.",
        en: "The function passed to `new Promise`, the executor, runs right away, synchronously, so `2` and `3` appear straight after `1`. `resolve` does not stop the function; the code after it continues. The `then` callback always runs later as a microtask, even when the promise is already fulfilled, so `4` appears after `5`.",
      },
      deep: {
        ar: "`resolve(\"4\")` يغيّر حالة الـ promise إلى fulfilled ويحفظ القيمة، لكنه لا يشغّل الـ callbacks فورًا. عندما نستدعي `then` على promise محقق، يضع الـ callback في طابور الـ microtasks.\n\nالـ microtasks تعمل عندما يفرغ الـ call stack، أي بعد `console.log(\"5\")`. هذه القاعدة تجعل سلوك الـ promises ثابتًا: الـ callback يعمل دائمًا بشكل غير متزامن، ولا يعمل أحيانًا فورًا وأحيانًا لاحقًا.\n\nلهذا السبب أيضًا الكود المتزامن الثقيل داخل الـ executor يوقف الصفحة مثل أي كود آخر.",
        en: "`resolve(\"4\")` moves the promise to fulfilled and stores the value, but it does not run callbacks right away. Calling `then` on a fulfilled promise puts the callback in the microtask queue.\n\nMicrotasks run when the call stack is empty, that is, after `console.log(\"5\")`. This rule makes promises predictable: a callback always runs asynchronously, never sometimes now and sometimes later.\n\nIt is also why heavy synchronous code inside the executor freezes the page like any other code.",
      },
      mistake: {
        ar: "الظن أن `resolve()` أو `reject()` تعمل مثل `return`. الكود بعدها يستمر في العمل. إذا أردت التوقف فاكتب `return resolve(value)`.",
        en: "Thinking that `resolve()` or `reject()` work like `return`. The code after them keeps running. If you want to stop, write `return resolve(value)`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/Promise",
      "https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide",
    ],
  },
  {
    id: "js-timer-microtask",
    topic: "event-loop",
    level: "mid",
    prompt: {
      ar: "بأي ترتيب تظهر الرسائل؟ انتبه إلى الـ promise داخل الـ timeout، والـ timeout داخل الـ promise.",
      en: "In what order do the messages appear? Watch the promise inside the timeout, and the timeout inside the promise.",
    },
    code: {
      language: "js",
      source: `setTimeout(() => {
  console.log("timeout 1");
  Promise.resolve().then(() => console.log("promise inside timeout 1"));
}, 0);

setTimeout(() => console.log("timeout 2"), 0);

Promise.resolve().then(() => {
  console.log("promise 1");
  setTimeout(() => console.log("timeout 3"), 0);
});`,
    },
    output: "promise 1\ntimeout 1\npromise inside timeout 1\ntimeout 2\ntimeout 3",
    answer: {
      short: {
        ar: "بعد انتهاء الكود المتزامن تعمل كل الـ microtasks أولًا، فيظهر `promise 1`، وهو يضيف `timeout 3` في آخر طابور المهام. ثم يأخذ الـ event loop مهمة واحدة: `timeout 1`. وبعد كل مهمة تُفرَّغ الـ microtasks كلها، لذلك يظهر الـ promise الذي داخلها قبل `timeout 2`. ثم `timeout 2`، ثم `timeout 3` لأنه أُضيف أخيرًا.",
        en: "After the synchronous code finishes, all microtasks run first, so `promise 1` appears, and it adds `timeout 3` to the end of the task queue. Then the event loop takes one task: `timeout 1`. After every task the microtask queue is emptied, so the promise inside it runs before `timeout 2`. Then `timeout 2`, then `timeout 3`, because it was added last.",
      },
      deep: {
        ar: "الدورة الواحدة للـ event loop: مهمة واحدة من طابور المهام (macrotask)، ثم كل الـ microtasks حتى يفرغ طابورها، ثم فرصة للرسم، ثم المهمة التالية.\n\nالـ timeouts ذات نفس المدة تعمل بترتيب إضافتها. `timeout 1` و`timeout 2` أُضيفا أثناء الكود المتزامن، و`timeout 3` أُضيف لاحقًا داخل microtask.\n\nإذا أضافت الـ microtasks microtasks جديدة بلا توقف، فلن يصل الـ event loop إلى المهمة التالية أبدًا وتتجمد الصفحة. هذا لا يحدث مع `setTimeout` المتكرر.",
        en: "One turn of the event loop: one task from the task queue (a macrotask), then every microtask until that queue is empty, then a chance to render, then the next task.\n\nTimeouts with the same delay run in the order they were added. `timeout 1` and `timeout 2` were added during the synchronous code, and `timeout 3` was added later, inside a microtask.\n\nIf microtasks keep adding new microtasks without end, the event loop never reaches the next task and the page freezes. A repeating `setTimeout` does not cause that.",
      },
      mistake: {
        ar: "الظن أن كل الـ timeouts تعمل معًا ثم تأتي الـ promises. الـ microtasks تُفرَّغ بعد كل مهمة، وليس مرة واحدة في النهاية.",
        en: "Thinking all the timeouts run together and the promises come after. The microtask queue is emptied after every single task, not once at the end.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide/In_depth",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model",
    ],
  },
  {
    id: "js-promise-chains-interleave",
    topic: "event-loop",
    level: "mid",
    prompt: {
      ar: "لدينا سلسلتا promises. بأي ترتيب تظهر الرسائل؟ ولماذا لا تنتهي السلسلة الأولى كلها أولًا؟",
      en: "There are two promise chains. In what order do the messages appear? And why does the first chain not finish first?",
    },
    code: {
      language: "js",
      source: `Promise.resolve()
  .then(() => console.log("A1"))
  .then(() => console.log("A2"))
  .then(() => console.log("A3"));

Promise.resolve()
  .then(() => console.log("B1"))
  .then(() => console.log("B2"));`,
    },
    output: "A1\nB1\nA2\nB2\nA3",
    answer: {
      short: {
        ar: "كل `then` ترجع promise جديدًا يتحقق فقط بعد أن يعمل الـ callback الخاص بها. لذلك في البداية لا يوجد في طابور الـ microtasks إلا `A1` و`B1`. عندما يعمل `A1` يتحقق الـ promise التالي، فيدخل `A2` في آخر الطابور بعد `B1`. هكذا تتناوب السلسلتان خطوة بخطوة.",
        en: "Each `then` returns a new promise that is fulfilled only after its own callback runs. So at first the microtask queue holds only `A1` and `B1`. When `A1` runs, the next promise is fulfilled, so `A2` joins the end of the queue, after `B1`. That way the two chains take turns, step by step.",
      },
      deep: {
        ar: "طابور الـ microtasks يعمل بترتيب الدخول (FIFO). السلسلة لا تضع كل خطواتها في الطابور مرة واحدة. كل خطوة تنتظر الخطوة التي قبلها، ثم تدخل في آخر الطابور.\n\nالخلاصة العملية: لا تعتمد على الترتيب بين سلسلتين مستقلتين. إذا كان شيء يجب أن يحدث بعد آخر، فاجعله في نفس السلسلة أو انتظره بـ `await`.\n\nملاحظة: إذا أرجع الـ callback promise بدل قيمة عادية، فهذا يضيف خطوات انتظار إضافية في الطابور، ويتغير التوقيت.",
        en: "The microtask queue runs first in, first out. A chain does not put all its steps in the queue at once. Each step waits for the one before it, then joins the end of the queue.\n\nThe practical lesson: do not rely on the order between two independent chains. If one thing must happen after another, put it in the same chain or wait for it with `await`.\n\nA note: if a callback returns a promise instead of a plain value, that adds extra waiting steps in the queue, and the timing changes.",
      },
      mistake: {
        ar: "الظن أن السلسلة كلها تعمل دفعة واحدة لأن كل الـ promises محققة من البداية. كل `then` تنتظر دورها في الطابور.",
        en: "Thinking the whole chain runs in one go because every promise is already fulfilled. Each `then` waits for its own turn in the queue.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then",
      "https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide",
    ],
  },
];
