import type { Question } from "../types";

// Station: useEffect. Written for CodeMap; every `output` is checked by react-samples.test.ts.

export const reactEffects: Question[] = [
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
    sources: [
      "https://react.dev/learn/synchronizing-with-effects",
      "https://react.dev/reference/react/useEffect",
    ],
  },
  {
    id: "react-effect-deps",
    topic: "react-effects",
    level: "junior",
    prompt: {
      ar: "نعرض المكوّن، ثم نضغط `+1`، ثم نكتب حرفًا في الحقل (بدون `StrictMode`). ماذا يُطبع وبأي ترتيب؟",
      en: "We render the component, click `+1`, then type a letter in the field (without `StrictMode`). What is printed, and in what order?",
    },
    code: {
      language: "jsx",
      source: `import { useEffect, useState } from "react";

export default function Demo() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState("");

  useEffect(() => {
    console.log("every render");
  });

  useEffect(() => {
    console.log("first render only");
  }, []);

  useEffect(() => {
    console.log("count is", count);
  }, [count]);

  return (
    <>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <input value={text} onChange={(e) => setText(e.target.value)} />
    </>
  );
}`,
    },
    output: "every render\nfirst render only\ncount is 0\nevery render\ncount is 1\nevery render",
    answer: {
      short: {
        ar: "مصفوفة الاعتماديات تحدد متى يعمل الـ effect. بدون مصفوفة: بعد كل render. مع `[]`: بعد أول render فقط. مع `[count]`: بعد أول render، ثم كلما تغيّرت `count`. لذلك بعد الضغط على `+1` يعمل الأول والثالث، وبعد الكتابة يعمل الأول فقط. والـ effects في نفس المكوّن تعمل بترتيب كتابتها.",
        en: "The dependency array decides when an effect runs. No array: after every render. `[]`: after the first render only. `[count]`: after the first render, then whenever `count` changes. So after clicking `+1` the first and third run, and after typing only the first runs. Effects in the same component run in the order they are written.",
      },
      deep: {
        ar: "React يقارن كل قيمة في المصفوفة بقيمتها في الـ render السابق باستخدام `Object.is`. إذا تغيّرت أي قيمة يعمل الـ effect.\n\nالـ effects تعمل بعد أن يحدّث React الـ DOM، وليس أثناء الـ render. لذلك الكود داخلها يرى الصفحة بعد التحديث.\n\nمصفوفة الاعتماديات ليست اختيارًا شخصيًا: يجب أن تحتوي كل قيمة من المكوّن يستخدمها الـ effect. أداة الـ lint `react-hooks/exhaustive-deps` تنبهك إذا نسيت قيمة.\n\nفي التطوير مع `StrictMode` يعمل كل effect مرتين عند أول عرض، عمدًا.",
        en: "React compares each value in the array with its value from the previous render using `Object.is`. If any value changed, the effect runs.\n\nEffects run after React has updated the DOM, not during render. So the code inside them sees the page after the update.\n\nThe dependency array is not a matter of taste: it must include every value from the component that the effect uses. The `react-hooks/exhaustive-deps` lint rule warns you when one is missing.\n\nIn development with `StrictMode`, every effect runs twice on the first render, on purpose.",
      },
      mistake: {
        ar: "حذف قيمة من مصفوفة الاعتماديات حتى لا يعمل الـ effect كثيرًا. النتيجة أن الـ effect يرى قيمة قديمة (stale) من render سابق. الحل الصحيح هو تغيير الكود، مثل نقل الحساب داخل الـ effect، وليس إخفاء الاعتمادية.",
        en: "Leaving a value out of the dependency array so the effect runs less often. The effect then sees a stale value from an earlier render. The real fix is to change the code, like moving the calculation inside the effect, not to hide the dependency.",
      },
    },
    sources: [
      "https://react.dev/reference/react/useEffect#examples-dependencies",
      "https://react.dev/learn/lifecycle-of-reactive-effects",
    ],
  },
  {
    id: "react-object-dependency",
    topic: "react-effects",
    level: "mid",
    prompt: {
      ar: "نعرض `<Chat roomId=\"general\" />`، ثم يكتب المستخدم حرفًا في الحقل (بدون `StrictMode`). في هذا الكود خطأ: ماذا يُطبع؟ لماذا يعيد الاتصال وهو لم يغيّر الغرفة؟",
      en: "We render `<Chat roomId=\"general\" />`, then the user types a letter in the field (without `StrictMode`). This code has a bug: what is printed? Why does it reconnect when the room did not change?",
    },
    code: {
      language: "jsx",
      source: `import { useEffect, useState } from "react";

function Chat({ roomId }) {
  const [draft, setDraft] = useState("");
  const options = { roomId, retry: true };

  useEffect(() => {
    console.log("connect", options.roomId);
    return () => console.log("disconnect", options.roomId);
  }, [options]);

  return <input value={draft} onChange={(e) => setDraft(e.target.value)} />;
}`,
    },
    output: "connect general\ndisconnect general\nconnect general",
    answer: {
      short: {
        ar: "الكتابة تغيّر `draft`، فيعمل render جديد، وفيه يُنشأ كائن `options` جديد. React يقارن الاعتماديات بـ `Object.is`، والكائن الجديد لا يساوي القديم حتى لو كان المحتوى نفسه، فيقطع الاتصال ويعيده مع كل حرف. الحل: إنشاء الكائن داخل الـ effect، وجعل الاعتمادية القيمة البسيطة `roomId`.",
        en: "Typing changes `draft`, which triggers a new render, and that render creates a new `options` object. React compares dependencies with `Object.is`, and a new object is never equal to the old one, even with the same content, so it disconnects and reconnects on every keystroke. The fix: create the object inside the effect and depend on the plain value `roomId`.",
      },
      deep: {
        ar: "كل كائن أو مصفوفة أو دالة تُكتب داخل المكوّن تُنشأ من جديد في كل render. إذا وضعتها في الاعتماديات سيعمل الـ effect بعد كل render.\n\nالحلول بالترتيب: انقل الكائن داخل الـ effect، أو انقله خارج المكوّن إذا كان لا يعتمد على props أو state، أو اعتمد على الخصائص البسيطة التي تحتاجها فقط. أما `useMemo` و`useCallback` فهما الحل الأخير.\n\nوللدوال نفس القاعدة: دالة معرّفة في المكوّن ومستخدمة في الـ effect الأفضل أن تُكتب داخل الـ effect.",
        en: "Every object, array or function written inside the component is created again on every render. Put one in the dependencies and the effect runs after every render.\n\nThe fixes, in order: move the object inside the effect, move it outside the component if it uses no props or state, or depend only on the primitive properties you need. `useMemo` and `useCallback` are the last resort.\n\nThe same rule applies to functions: a function defined in the component and used by the effect is best written inside the effect.",
      },
      mistake: {
        ar: "حذف `options` من الاعتماديات لإيقاف إعادة الاتصال. عندها لن يعيد الاتصال أيضًا عندما تتغير الغرفة فعلًا، ويبقى متصلًا بالغرفة القديمة.",
        en: "Removing `options` from the dependencies to stop the reconnecting. Then it will not reconnect when the room really changes either, and it stays connected to the old room.",
      },
    },
    sources: ["https://react.dev/learn/removing-effect-dependencies#does-some-reactive-value-change-unintentionally"],
  },
  {
    id: "react-fetch-race",
    topic: "react-effects",
    level: "mid",
    prompt: {
      ar: "نعرض `<Profile userId={1} />`، ثم نغيّرها فورًا إلى `userId={2}`، وننتظر الردين. الطلب الأول أبطأ. في هذا الكود خطأ: ماذا تعرض الشاشة في النهاية؟",
      en: "We render `<Profile userId={1} />`, immediately change it to `userId={2}`, and wait for both responses. The first request is slower. This code has a bug: what does the screen show at the end?",
    },
    code: {
      language: "jsx",
      source: `import { useEffect, useState } from "react";

function fetchUser(id) {
  const delay = id === 1 ? 50 : 10;
  return new Promise((resolve) =>
    setTimeout(() => resolve({ name: id === 1 ? "Sara" : "Omar" }), delay)
  );
}

export function Profile({ userId }) {
  const [name, setName] = useState("Loading…");

  useEffect(() => {
    fetchUser(userId).then((user) => setName(user.name));
  }, [userId]);

  return <p>{name}</p>;
}`,
    },
    output: "Sara",
    answer: {
      short: {
        ar: "تعرض الشاشة `Sara` رغم أن المستخدم الحالي هو `2`. الطلبان يعملان معًا، ورد Omar يصل أولًا، ثم يصل رد Sara المتأخر ويكتب فوقه. هذا race condition. الحل: cleanup يضع علامة مثل `let ignore = false` ثم `ignore = true` في الدالة المرجعة، ولا نستدعي `setName` إذا كانت `ignore` صحيحة. أو نلغي الطلب نفسه بـ `AbortController`.",
        en: "The screen shows `Sara`, even though the current user is `2`. Both requests run at once; Omar's response arrives first, then Sara's late response arrives and overwrites it. That is a race condition. The fix is a cleanup with a flag, `let ignore = false`, set to `true` in the returned function, and skipping `setName` when `ignore` is true. Or cancel the request itself with an `AbortController`.",
      },
      deep: {
        ar: "عندما تتغير `userId` يشغّل React الـ cleanup الخاص بالـ effect القديم قبل الـ effect الجديد. لذلك العلامة `ignore` الخاصة بالطلب القديم تصبح `true`، ورده يُتجاهل عندما يصل. كل render له متغير `ignore` خاص به بفضل الـ closure.\n\n`AbortController` أفضل مع `fetch` لأنه يوقف الطلب في الشبكة فعلًا، مع الانتباه إلى أن الإلغاء يرفض الـ promise بخطأ اسمه `AbortError` يجب تجاهله.\n\nفي التطبيقات الحقيقية، مكتبات server state مثل TanStack Query أو الـ framework نفسه تحل هذه المشكلة مع التخزين المؤقت.",
        en: "When `userId` changes, React runs the old effect's cleanup before the new effect. So the old request's `ignore` flag becomes `true`, and its response is ignored when it arrives. Each render has its own `ignore` variable, thanks to the closure.\n\n`AbortController` is better with `fetch` because it really stops the network request; note that aborting rejects the promise with an `AbortError`, which you should ignore.\n\nIn real apps, server-state libraries such as TanStack Query, or the framework itself, solve this along with caching.",
      },
      mistake: {
        ar: "الظن أن الطلبات ترجع بنفس ترتيب إرسالها. الشبكة لا تضمن ذلك، والمشكلة تظهر كثيرًا مع البحث أثناء الكتابة، حيث يُرسل طلب مع كل حرف.",
        en: "Assuming responses come back in the order the requests were sent. The network does not guarantee it, and the bug shows up a lot with search-as-you-type, where every keystroke sends a request.",
      },
    },
    sources: [
      "https://react.dev/learn/synchronizing-with-effects#fetching-data",
      "https://react.dev/reference/react/useEffect#fetching-data-with-effects",
    ],
  },
  {
    id: "react-derived-in-effect",
    topic: "react-effects",
    level: "junior",
    prompt: {
      ar: "نعرض المكوّن مرة واحدة (بدون `StrictMode`). ماذا يُطبع؟ لماذا لا نحتاج `useEffect` هنا أصلًا؟",
      en: "We render the component once (without `StrictMode`). What is printed? Why is `useEffect` not needed here at all?",
    },
    code: {
      language: "jsx",
      source: `import { useEffect, useState } from "react";

export default function Name() {
  const [first] = useState("Sara");
  const [last] = useState("Ali");
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    setFullName(first + " " + last);
  }, [first, last]);

  console.log("render with", JSON.stringify(fullName));
  return <p>{fullName}</p>;
}`,
    },
    output: 'render with ""\nrender with "Sara Ali"',
    answer: {
      short: {
        ar: "يعمل المكوّن مرتين: الأولى بنص فارغ، ثم يعمل الـ effect ويغيّر الـ state، فيحدث render ثانٍ بالاسم الكامل. أي أن المستخدم يرى قيمة فارغة لحظة، والعمل يتضاعف. `fullName` يمكن حسابه من `first` و`last`، فهو ليس state. الأفضل: `const fullName = first + \" \" + last` مباشرة أثناء الـ render، فيكون render واحد بالقيمة الصحيحة.",
        en: "The component runs twice: first with an empty string, then the effect runs and sets state, causing a second render with the full name. So the user briefly sees an empty value, and the work doubles. `fullName` can be computed from `first` and `last`, so it is not state. Better: `const fullName = first + \" \" + last`, directly during render, giving one render with the right value.",
      },
      deep: {
        ar: "الـ effects مخصصة لمزامنة المكوّن مع شيء خارج React: اتصال بالشبكة، أو اشتراك، أو مكتبة لا تعرف React. حساب قيمة من الـ props أو الـ state ليس مزامنة مع شيء خارجي.\n\nإذا كان الحساب ثقيلًا، فالحل `useMemo` وليس effect.\n\nونفس الفكرة مع الأحداث: كود يجب أن يعمل لأن المستخدم ضغط زرًا مكانه داخل الـ event handler، وليس في effect يراقب state.",
        en: "Effects are for synchronising the component with something outside React: a network connection, a subscription, or a library that does not know React. Computing a value from props or state is not syncing with anything external.\n\nIf the computation is expensive, the answer is `useMemo`, not an effect.\n\nThe same idea applies to events: code that must run because the user clicked a button belongs in the event handler, not in an effect that watches state.",
      },
      mistake: {
        ar: "استخدام سلسلة من الـ effects، كل واحد يغيّر state يعتمد عليه effect آخر. كل خطوة تضيف render، والكود يصبح صعب الفهم. احسب كل ما يمكن حسابه أثناء الـ render.",
        en: "Chaining effects, each one setting state that another effect depends on. Every link adds a render, and the code becomes hard to follow. Compute everything you can during render.",
      },
    },
    sources: ["https://react.dev/learn/you-might-not-need-an-effect"],
  },
];
