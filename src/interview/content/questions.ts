import type { Question } from "./types";

// Written for CodeMap. Every `output` is checked by content.test.ts, which runs the code.

export const questions: Question[] = [
  {
    id: "js-equality",
    topic: "types-equality",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ولماذا تختلف نتيجة `==` عن `===`؟",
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
      },
      deep: {
        ar: "في `0 == \"\"` تحوّل JavaScript النص الفارغ إلى رقم فيصبح `0`، فتكون النتيجة `true`. أما `0 === \"\"` فتعطي `false` مباشرة لأن النوعين مختلفان.\n\nهناك قاعدة خاصة: `null` و`undefined` يساوي كل منهما الآخر مع `==`، ولا يساويان أي قيمة أخرى، لذلك `null == 0` تعطي `false`.\n\nو`NaN` هي القيمة الوحيدة التي لا تساوي نفسها. للتحقق منها نستخدم `Number.isNaN(value)`.",
      },
      mistake: {
        ar: "الظن أن `null == 0` تعطي `true` لأن `null` «تشبه الصفر». المفاجأة أن `null >= 0` تعطي `true` فعلًا، لأن `>=` تحوّل `null` إلى رقم، بينما `==` لا تفعل ذلك مع `null`.",
      },
    },
  },
  {
    id: "js-closures-loop",
    topic: "closures",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ولماذا تختلف الحلقة الأولى عن الثانية؟",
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
      },
      deep: {
        ar: "نطاق `var` هو الدالة كلها (function scope)، أما نطاق `let` فهو الكتلة (block scope). والحلقة `for` مع `let` تنشئ نسخة جديدة من `j` في كل دورة.\n\nالدوال لا تعمل أثناء الحلقة. `setTimeout` يؤجلها حتى ينتهي الكود الحالي كله، وعندها تكون الحلقة الأولى قد رفعت `i` إلى `3`. والـ closure يحمل مرجعًا للمتغير، لذلك ترى الدوال الثلاث آخر قيمة له.",
      },
      mistake: {
        ar: "القول إن `setTimeout` مع `0` يعمل فورًا. هو ينتظر حتى ينتهي الكود الحالي، ولهذا تنتهي الحلقة قبل أن تطبع أي دالة. والخطأ الثاني هو الظن أن الـ closure ينسخ القيمة؛ هو يحتفظ بالمتغير نفسه.",
      },
    },
  },
  {
    id: "js-this-call-site",
    topic: "this-binding",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ومن يحدد قيمة `this` في كل سطر؟",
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
      },
      deep: {
        ar: "قاعدة سريعة: انظر إلى ما قبل النقطة وقت الاستدعاء. `user.greet()` ← `this` هو `user`. `greet()` بدون شيء قبلها ← `this` هو `undefined` في strict mode، وفي الوضع العادي يصبح الكائن العام.\n\n`call` يستدعي الدالة فورًا مع `this` نختاره، و`bind` يرجع دالة جديدة ثُبّت فيها `this`. أما arrow functions فليس لها `this` خاص؛ تأخذه من المكان الذي كُتبت فيه.",
      },
      mistake: {
        ar: "تمرير method كـ callback، مثل `setTimeout(user.greet, 0)`، ثم التفاجؤ بأن `this` لم يعد `user`. الحل: `user.greet.bind(user)` أو arrow function مثل `() => user.greet()`.",
      },
    },
  },
  {
    id: "js-event-loop-order",
    topic: "event-loop",
    level: "mid",
    prompt: {
      ar: "بأي ترتيب تظهر الأرقام؟ اشرح السبب خطوة بخطوة.",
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
      },
      deep: {
        ar: "الـ Event Loop ينفّذ الكود الحالي حتى نهايته، ثم يفرغ طابور الـ microtasks بالكامل قبل أن يأخذ أي مهمة من طابور الـ macrotasks.\n\n`then` و`queueMicrotask` وما بعد `await` كلها microtasks. والدالة `async` تعمل بشكل متزامن حتى أول `await`، لذلك يظهر `5` فورًا، وما بعد `await` ينتقل إلى طابور الـ microtasks.\n\nأما `setTimeout(fn, 0)` فيضع الدالة في طابور الـ macrotasks، فتنتظر حتى تنتهي كل الـ microtasks.",
      },
      mistake: {
        ar: "الظن أن كل ما داخل دالة `async` يعمل لاحقًا. الجزء الذي قبل أول `await` يعمل فورًا مع الكود المتزامن، ولهذا يظهر `5` قبل `7`.",
      },
    },
  },
  {
    id: "react-batched-updates",
    topic: "react-state",
    level: "junior",
    prompt: {
      ar: "ضغط المستخدم على الزر مرة واحدة. ما الرقم الذي سيظهر على الزر؟ وكيف تجعله يزيد بمقدار 3؟",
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
      },
      deep: {
        ar: "`setCount` لا يغيّر `count` فورًا؛ هو يطلب من React عمل render جديد بقيمة جديدة. وReact يجمع كل التحديثات التي تحدث في نفس الحدث (batching) ثم يعمل render واحدًا.\n\nالمتغير `count` داخل هذا الـ render صورة ثابتة (snapshot). عندما نمرر دالة مثل `c => c + 1` يضعها React في طابور وينفذها بالترتيب، وكل واحدة تستلم ناتج التي قبلها: `0` ثم `1` ثم `2` ثم `3`.",
      },
      mistake: {
        ar: "كتابة `console.log(count)` مباشرة بعد `setCount` وتوقع رؤية القيمة الجديدة. ستظهر القيمة القديمة، لأن القيمة الجديدة لا تصل إلا في الـ render التالي.",
      },
    },
  },
  {
    id: "react-effect-cleanup",
    topic: "react-effects",
    level: "mid",
    prompt: {
      ar: "نعرض `<Chat roomId=\"general\" />`، ثم نغيّر `roomId` إلى `\"jobs\"`، ثم نزيل المكوّن من الصفحة. ماذا يُطبع وبأي ترتيب؟ (بدون `StrictMode`)",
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
      },
      deep: {
        ar: "الدالة التي يرجعها `useEffect` هي الـ cleanup. يستدعيها React قبل أن يشغّل الـ effect مرة أخرى، وعند إزالة المكوّن.\n\nكل render له نسخته من `roomId`، لذلك يطبع الـ cleanup القديم `general` حتى بعد أن أصبحت القيمة `jobs`. وهذا ما يجعل قطع الاتصال القديم صحيحًا دائمًا. ومصفوفة الاعتماديات `[roomId]` معناها: أعد التشغيل فقط عندما تتغير `roomId`.",
      },
      mistake: {
        ar: "نسيان الـ cleanup، فيبقى الاتصال القديم مفتوحًا عند تغيير الغرفة. وفي وضع التطوير مع `StrictMode` يشغّل React عند أول عرض الـ effect ثم الـ cleanup ثم الـ effect مرة أخرى، عمدًا، ليكشف هذا الخطأ. هذا لا يحدث في production.",
      },
    },
  },
];
