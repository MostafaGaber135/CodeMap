import type { Question } from "./types";

// Written for CodeMap. Every `output` is checked by content.test.ts, which runs the code.

export const questions: Question[] = [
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
        ar: "`===` يقارن القيمة والنوع معًا بدون أي تحويل. أما `==` فيحوّل النوع أولًا حسب قواعد محددة ثم يقارن. لذلك أستخدم `===` دائمًا، والاستثناء المقبول عادةً هو `value == null` لأنه يتحقق من `null` و`undefined` معًا.",
        en: "The `===` operator compares value and type together, with no conversion. `==` first converts the types by fixed rules, then compares. So I always use `===`; the one exception most teams accept is `value == null`, which checks for both `null` and `undefined`.",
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
  },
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
  },
  {
    id: "js-this-call-site",
    topic: "this-binding",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ومن يحدد قيمة `this` في كل سطر؟",
      en: "What does this code print? And what decides the value of `this` on each line?",
    },
    code: {
      language: "js",
      source: `"use strict";

const user = {
  name: "Sara",
  greet() {
    return "Hi " + this.name;
  },
};

const greet = user.greet;
const bound = user.greet.bind({ name: "Omar" });

console.log(user.greet());
console.log(bound());
console.log(greet.call({ name: "Lina" }));

try {
  greet();
} catch (error) {
  console.log(error.constructor.name);
}`,
    },
    output: "Hi Sara\nHi Omar\nHi Lina\nTypeError",
    answer: {
      short: {
        ar: "قيمة `this` تتحدد عند استدعاء الدالة، وليس عند كتابتها. `user.greet()` تجعل `this` هو `user`. عندما ننسخ الدالة إلى متغير ونستدعيها وحدها يكون `this` هو `undefined` في strict mode، فيحدث `TypeError`. و`bind` و`call` يحددان `this` بأنفسنا.",
        en: "The value of `this` is decided when the function is called, not when it is written. `user.greet()` makes `this` the `user` object. When we copy the method into a variable and call it on its own, `this` is `undefined` in strict mode, so we get a `TypeError`. `bind` and `call` let us choose `this` ourselves.",
      },
      deep: {
        ar: "قاعدة سريعة: انظر إلى ما قبل النقطة وقت الاستدعاء. `user.greet()` ← `this` هو `user`. `greet()` بدون شيء قبلها ← `this` هو `undefined` في strict mode، وفي الوضع العادي يصبح الكائن العام.\n\n`call` يستدعي الدالة فورًا مع `this` نختاره، و`bind` يرجع دالة جديدة ثُبّت فيها `this`. أما arrow functions فليس لها `this` خاص؛ تأخذه من المكان الذي كُتبت فيه.",
        en: "A quick rule: look at what is before the dot at the moment of the call. `user.greet()` → `this` is `user`. `greet()` with nothing before it → `this` is `undefined` in strict mode, and the global object in sloppy mode.\n\n`call` runs the function right away with the `this` we pass, and `bind` returns a new function with `this` fixed. Arrow functions have no `this` of their own; they take it from where they were written.",
      },
      mistake: {
        ar: "تمرير method كـ callback، مثل `setTimeout(user.greet, 0)`، ثم التفاجؤ بأن `this` لم يعد `user`. الحل: `user.greet.bind(user)` أو arrow function مثل `() => user.greet()`.",
        en: "Passing a method as a callback, like `setTimeout(user.greet, 0)`, then being surprised that `this` is no longer `user`. The fix: `user.greet.bind(user)` or an arrow function like `() => user.greet()`.",
      },
    },
  },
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
  },
  {
    id: "react-batched-updates",
    topic: "react-state",
    level: "junior",
    prompt: {
      ar: "ضغط المستخدم على الزر مرة واحدة. ما الرقم الذي سيظهر على الزر؟ وكيف تجعله يزيد بمقدار 3؟",
      en: "The user clicks the button once. What number does the button show? And how would you make it go up by 3?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }

  return <button onClick={handleClick}>{count}</button>;
}`,
    },
    output: "1",
    answer: {
      short: {
        ar: "سيظهر `1` وليس `3`. داخل نفس الـ render قيمة `count` ثابتة وتساوي `0`، فكل سطر يطلب `setCount(0 + 1)`. لزيادتها 3 مرات نستخدم صيغة الدالة `setCount(c => c + 1)`، لأن React يمرر لها آخر قيمة في كل مرة.",
        en: "It shows `1`, not `3`. Within one render, `count` is fixed at `0`, so every line asks for `setCount(0 + 1)`. To add 3, use the updater form `setCount(c => c + 1)`, because React passes it the latest value each time.",
      },
      deep: {
        ar: "`setCount` لا يغيّر `count` فورًا؛ هو يطلب من React عمل render جديد بقيمة جديدة. وReact يجمع كل التحديثات التي تحدث في نفس الحدث (batching) ثم يعمل render واحدًا.\n\nالمتغير `count` داخل هذا الـ render صورة ثابتة (snapshot). عندما نمرر دالة مثل `c => c + 1` يضعها React في طابور وينفذها بالترتيب، وكل واحدة تستلم ناتج التي قبلها: `0` ثم `1` ثم `2` ثم `3`.",
        en: "`setCount` does not change `count` right away; it asks React for a new render with a new value. React groups all the updates from the same event (batching) and then renders once.\n\nThe `count` variable in this render is a fixed snapshot. When we pass a function like `c => c + 1`, React queues it and runs the queue in order, each call receiving the result of the one before: `0`, then `1`, then `2`, then `3`.",
      },
      mistake: {
        ar: "كتابة `console.log(count)` مباشرة بعد `setCount` وتوقع رؤية القيمة الجديدة. ستظهر القيمة القديمة، لأن القيمة الجديدة لا تصل إلا في الـ render التالي.",
        en: "Writing `console.log(count)` right after `setCount` and expecting the new value. You see the old value, because the new one only arrives in the next render.",
      },
    },
  },
  {
    id: "react-effect-cleanup",
    topic: "react-effects",
    level: "mid",
    prompt: {
      ar: "نعرض `<Chat roomId=\"general\" />`، ثم نغيّر `roomId` إلى `\"jobs\"`، ثم نزيل المكوّن من الصفحة. ماذا يُطبع وبأي ترتيب؟ (بدون `StrictMode`)",
      en: "We render `<Chat roomId=\"general\" />`, then change `roomId` to `\"jobs\"`, then remove the component from the page. What is printed, and in what order? (Without `StrictMode`.)",
    },
    code: {
      language: "jsx",
      source: `import { useEffect } from "react";

function Chat({ roomId }) {
  useEffect(() => {
    console.log("connect", roomId);
    return () => console.log("disconnect", roomId);
  }, [roomId]);

  return <h2>{roomId}</h2>;
}`,
    },
    output: "connect general\ndisconnect general\nconnect jobs\ndisconnect jobs",
    answer: {
      short: {
        ar: "عند أول عرض يعمل الـ effect فيطبع `connect general`. عندما تتغير `roomId` يشغّل React دالة التنظيف (cleanup) القديمة أولًا بالقيمة القديمة، ثم الـ effect الجديد. وعند إزالة المكوّن يعمل آخر cleanup.",
        en: "On the first render the effect runs and prints `connect general`. When `roomId` changes, React first runs the old cleanup with the old value, then the new effect. When the component is removed, the last cleanup runs.",
      },
      deep: {
        ar: "الدالة التي يرجعها `useEffect` هي الـ cleanup. يستدعيها React قبل أن يشغّل الـ effect مرة أخرى، وعند إزالة المكوّن.\n\nكل render له نسخته من `roomId`، لذلك يطبع الـ cleanup القديم `general` حتى بعد أن أصبحت القيمة `jobs`. وهذا ما يجعل قطع الاتصال القديم صحيحًا دائمًا. ومصفوفة الاعتماديات `[roomId]` معناها: أعد التشغيل فقط عندما تتغير `roomId`.",
        en: "The function returned from `useEffect` is the cleanup. React calls it before running the effect again, and when the component is removed.\n\nEach render has its own `roomId`, so the old cleanup prints `general` even after the value has become `jobs`. That is what makes disconnecting from the old room always correct. The dependency array `[roomId]` means: run again only when `roomId` changes.",
      },
      mistake: {
        ar: "نسيان الـ cleanup، فيبقى الاتصال القديم مفتوحًا عند تغيير الغرفة. وفي وضع التطوير مع `StrictMode` يشغّل React عند أول عرض الـ effect ثم الـ cleanup ثم الـ effect مرة أخرى، عمدًا، ليكشف هذا الخطأ. هذا لا يحدث في production.",
        en: "Forgetting the cleanup, so the old connection stays open when the room changes. In development with `StrictMode`, React runs the effect, then the cleanup, then the effect again on the first render, on purpose, to expose this mistake. This does not happen in production.",
      },
    },
  },
];
