import type { Question } from "../types";

// Station: Refs, memoization and custom hooks. Written for CodeMap; every `output` is checked by
// react-samples.test.ts, which renders the code and repeats what the prompt describes.

export const reactRefsHooks: Question[] = [
  {
    id: "react-ref-vs-state",
    topic: "react-refs-hooks",
    level: "junior",
    prompt: {
      ar: "ضغط المستخدم `Ref +1` ثلاث مرات، ثم `State +1` مرة. ماذا يعرض السطر بعد كل خطوة؟ ما الفرق بين `useRef` و`useState`؟",
      en: "The user clicks `Ref +1` three times, then `State +1` once. What does the line show after each step? What is the difference between `useRef` and `useState`?",
    },
    code: {
      language: "jsx",
      source: `import { useRef, useState } from "react";

export default function Clicks() {
  const refCount = useRef(0);
  const [stateCount, setStateCount] = useState(0);

  return (
    <>
      <button onClick={() => (refCount.current += 1)}>Ref +1</button>
      <button onClick={() => setStateCount(stateCount + 1)}>State +1</button>
      <p>ref: {refCount.current}, state: {stateCount}</p>
    </>
  );
}`,
    },
    output: "ref: 0, state: 0\nref: 3, state: 1",
    answer: {
      short: {
        ar: "تغيير `ref.current` لا يسبب render، فتبقى الشاشة على `0` رغم أن القيمة أصبحت `3`. وعندما يتغير الـ state يحدث render، فتظهر القيمتان الحاليتان. الاثنان يحتفظان بالقيمة بين الـ renders، لكن الـ state للبيانات التي تظهر على الشاشة، والـ ref لقيم لا تؤثر على العرض، مثل id لـ timer أو عنصر DOM.",
        en: "Changing `ref.current` does not cause a render, so the screen stays at `0` even though the value is now `3`. When state changes, a render happens and both current values appear. Both keep their value between renders, but state is for data shown on screen, and a ref is for values that do not affect what is displayed, like a timer id or a DOM element.",
      },
      deep: {
        ar: "`useRef` يرجع كائنًا ثابتًا `{ current: ... }`: نفس الكائن في كل render، ويمكن تغيير `current` في أي وقت.\n\nأشهر استخدام هو الوصول إلى عنصر DOM: `<input ref={inputRef} />` ثم `inputRef.current.focus()`. وفي React 19 يمكن أيضًا تمرير `ref` كـ prop عادية إلى مكوّن الدالة بدون `forwardRef`.\n\nلا تقرأ `ref.current` ولا تغيّره أثناء الـ render، إلا لتهيئته أول مرة. اجعل ذلك في event handlers والـ effects، لأن React لا يعرف متى يتغير الـ ref. المثال هنا يقرأ `refCount.current` أثناء الـ render لإظهار الفرق فقط، فلا تفعل ذلك في كود حقيقي.",
        en: "`useRef` returns a stable object, `{ current: ... }`: the same object on every render, and you can change `current` at any time.\n\nThe best-known use is reaching a DOM element: `<input ref={inputRef} />` then `inputRef.current.focus()`. In React 19 you can also pass `ref` to a function component as a normal prop, without `forwardRef`.\n\nDo not read or write `ref.current` during render, except to set it up the first time. Do it in event handlers and effects, because React does not know when a ref changes. The sample reads `refCount.current` during render only to show the difference; do not do that in real code.",
      },
      mistake: {
        ar: "استخدام ref لقيمة تظهر على الشاشة لتجنب الـ renders. الشاشة لن تتحدث في الوقت الصحيح، وتظهر القيمة القديمة حتى يحدث render لسبب آخر.",
        en: "Using a ref for a value shown on screen to avoid renders. The screen will not update at the right time, and shows the old value until something else causes a render.",
      },
    },
    sources: [
      "https://react.dev/reference/react/useRef",
      "https://react.dev/learn/referencing-values-with-refs#differences-between-refs-and-state",
    ],
  },
  {
    id: "react-memo-callback",
    topic: "react-refs-hooks",
    level: "mid",
    prompt: {
      ar: "نعرض `Parent`، ثم نضغط زر العدّاد مرة (بدون `StrictMode`). ماذا يُطبع؟ لماذا يعيد أحد الابنين الـ render رغم `memo`؟",
      en: "We render `Parent`, then click the counter button once (without `StrictMode`). What is printed? Why does one child re-render despite `memo`?",
    },
    code: {
      language: "jsx",
      source: `import { memo, useCallback, useState } from "react";

const Child = memo(function Child({ label, onClick }) {
  console.log("render", label);
  return <button onClick={onClick}>{label}</button>;
});

export default function Parent() {
  const [count, setCount] = useState(0);
  const inline = () => {};
  const stable = useCallback(() => {}, []);

  return (
    <>
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      <Child label="inline" onClick={inline} />
      <Child label="stable" onClick={stable} />
    </>
  );
}`,
    },
    output: "render inline\nrender stable\nrender inline",
    answer: {
      short: {
        ar: "`memo` يتخطى الـ render إذا كانت كل الـ props نفسها، والمقارنة بـ `Object.is`. الدالة `inline` تُنشأ من جديد في كل render لـ `Parent`، فتختلف الـ prop ويعيد الابن الـ render. أما `useCallback` فيرجع نفس الدالة ما دامت الاعتماديات لم تتغير، فيتخطى الابن الثاني الـ render. `useCallback` مفيد فقط مع ابن ملفوف بـ `memo` أو مع الاعتماديات.",
        en: "`memo` skips a render when every prop is the same, compared with `Object.is`. The `inline` function is created again on every render of `Parent`, so the prop differs and that child re-renders. `useCallback` returns the same function as long as its dependencies have not changed, so the second child skips the render. `useCallback` only helps with a child wrapped in `memo`, or in dependency arrays.",
      },
      deep: {
        ar: "افتراضيًا، عندما يعمل render لمكوّن، يعمل render لكل أبنائه، حتى لو لم تتغير الـ props. `memo` يغيّر هذا لمكوّن واحد.\n\n`useCallback(fn, deps)` هو `useMemo(() => fn, deps)`: يحفظ الدالة نفسها، ولا يمنع إنشاءها.\n\nالـ memoization ليس مجانيًا: مقارنة الـ props وحفظ القيم لها ثمن. استخدمها عندما يكون render الابن بطيئًا فعلًا. ومشروع React Compiler يمكن أن يضيف هذا تلقائيًا إذا فُعِّل في المشروع.\n\nفي التطوير مع `StrictMode` يستدعي React كل مكوّن مرتين في كل render، فيظهر كل سطر مطبوع أثناء الـ render مرتين. لذلك السؤال بدون `StrictMode`.",
        en: "By default, when a component renders, all its children render too, even with unchanged props. `memo` changes that for one component.\n\n`useCallback(fn, deps)` is `useMemo(() => fn, deps)`: it keeps the function itself; it does not stop it being created.\n\nMemoization is not free: comparing props and storing values cost something. Use it when a child's render is really slow. React Compiler can add this automatically when a project enables it.\n\nIn development with `StrictMode`, React calls each component twice per render, so every line logged during render appears twice. That is why the question says without `StrictMode`.",
      },
      mistake: {
        ar: "لف كل دالة بـ `useCallback` بدون أن يكون الابن ملفوفًا بـ `memo`. الابن سيعيد الـ render على كل حال مع render الأب، فلا فائدة، والكود أصبح أصعب قراءة.",
        en: "Wrapping every function in `useCallback` while the child is not wrapped in `memo`. The child re-renders with its parent anyway, so nothing is gained, and the code is harder to read.",
      },
    },
    sources: [
      "https://react.dev/reference/react/memo",
      "https://react.dev/reference/react/useCallback#skipping-re-rendering-of-components",
    ],
  },
  {
    id: "react-usememo",
    topic: "react-refs-hooks",
    level: "mid",
    prompt: {
      ar: "نعرض المكوّن، ثم نضغط `Theme`، ثم نكتب `an` في الحقل حرفًا حرفًا (بدون `StrictMode`). كم مرة تعمل `slowFilter`؟ ماذا يُطبع؟",
      en: "We render the component, click `Theme`, then type `an` in the field, one letter at a time (without `StrictMode`). How many times does `slowFilter` run? What is printed?",
    },
    code: {
      language: "jsx",
      source: `import { useMemo, useState } from "react";

const ITEMS = ["apple", "banana", "cherry"];

function slowFilter(items, query) {
  console.log("filtering for", JSON.stringify(query));
  return items.filter((item) => item.includes(query));
}

export default function Search() {
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(false);
  const visible = useMemo(() => slowFilter(ITEMS, query), [query]);

  return (
    <div className={dark ? "dark" : ""}>
      <button onClick={() => setDark(!dark)}>Theme</button>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <p>{visible.join(", ")}</p>
    </div>
  );
}`,
    },
    output: 'filtering for ""\nfiltering for "a"\nfiltering for "an"',
    answer: {
      short: {
        ar: "تعمل ثلاث مرات: عند أول render، ثم مع كل حرف لأن `query` تغيّرت، أي `\"a\"` ثم `\"an\"`. الضغط على `Theme` يسبب render، لكن `useMemo` يرى أن `query` لم تتغير فيرجع النتيجة المحفوظة بدون حساب. `useMemo` يحفظ نتيجة حساب ثقيل بين الـ renders، ويعيد الحساب فقط عندما تتغير اعتمادياته.",
        en: "It runs three times: on the first render, then once per letter, because `query` changed, to `\"a\"` and then `\"an\"`. Clicking `Theme` causes a render, but `useMemo` sees that `query` did not change and returns the saved result without recomputing. `useMemo` keeps the result of an expensive calculation between renders and recomputes only when its dependencies change.",
      },
      deep: {
        ar: "`useMemo` تحسين أداء فقط، وليس ضمانًا: React قد يتخلص من القيمة المحفوظة في حالات معينة. لذلك يجب أن يعمل الكود صحيحًا بدونه.\n\nله استخدام ثانٍ مهم: الحفاظ على نفس مرجع الكائن أو المصفوفة، حتى لا يتغير prop لمكوّن ملفوف بـ `memo`، أو اعتمادية في effect.\n\nفي التطوير مع `StrictMode` يستدعي React الدالة داخل `useMemo` مرتين للتأكد أنها نقية. ولا تستخدمه لحسابات بسيطة مثل جمع رقمين؛ ثمن الحفظ أكبر من الحساب.",
        en: "`useMemo` is only a performance optimisation, not a guarantee: React may throw away the cached value in some cases. So the code must still work correctly without it.\n\nIt has a second important use: keeping the same reference for an object or array, so a prop of a `memo` component, or an effect dependency, does not change.\n\nIn development with `StrictMode`, React calls the function inside `useMemo` twice to check that it is pure. And do not use it for cheap work like adding two numbers; the caching costs more than the calculation.",
      },
      mistake: {
        ar: "وضع side effects داخل `useMemo`، مثل طلب من الشبكة أو تغيير state. الدالة يجب أن تكون نقية، أي تحسب وترجع قيمة فقط. الـ side effects مكانها `useEffect` أو الـ event handlers.",
        en: "Putting side effects inside `useMemo`, like a network request or a state change. The function must be pure: it only computes and returns a value. Side effects belong in `useEffect` or event handlers.",
      },
    },
    sources: ["https://react.dev/reference/react/useMemo"],
  },
  {
    id: "react-custom-hook",
    topic: "react-refs-hooks",
    level: "junior",
    prompt: {
      ar: "ضغط المستخدم على زر Wi-Fi مرة. ماذا يعرض الزران؟ هل يشترك المكوّنان في الـ state لأنهما يستخدمان نفس الـ hook؟",
      en: "The user clicks the Wi-Fi button once. What do the two buttons show? Do the components share state because they use the same hook?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn((value) => !value);
  return [on, toggle];
}

function Switch({ label }) {
  const [on, toggle] = useToggle();
  return <button onClick={toggle}>{label}: {on ? "on" : "off"}</button>;
}

export default function Settings() {
  return (
    <>
      <Switch label="Wi-Fi" />
      <Switch label="Bluetooth" />
    </>
  );
}`,
    },
    output: "Wi-Fi: on\nBluetooth: off",
    answer: {
      short: {
        ar: "لا يشتركان. الـ custom hook دالة تستدعي hooks أخرى، وكل مكوّن يستدعيها يحصل على state خاص به، كأنه كتب `useState` بنفسه. الـ hook يشارك المنطق، وليس البيانات. لذلك يتغير Wi-Fi فقط. ولمشاركة البيانات نرفع الـ state إلى الأب أو نستخدم Context.",
        en: "They do not. A custom hook is a function that calls other hooks, and every component that calls it gets its own state, as if it had written `useState` itself. A hook shares logic, not data. That is why only Wi-Fi changes. To share data, lift the state to the parent or use Context.",
      },
      deep: {
        ar: "اسم الـ hook يجب أن يبدأ بـ `use`. هذا ليس شكلًا فقط: أدوات الـ lint تعتمد عليه لتطبيق قواعد الـ hooks، والقارئ يعرف أن الدالة قد تحتوي state أو effects.\n\nمتى تكتب custom hook؟ عندما يتكرر نفس المنطق في أكثر من مكوّن، مثل `useOnlineStatus` أو `useLocalStorage`، أو لتسمية جزء معقد من المكوّن باسم واضح.\n\nإذا كانت الدالة لا تستدعي أي hook، فهي دالة عادية ولا تحتاج البادئة `use`.",
        en: "A hook's name must start with `use`. It is not just style: lint tools rely on it to enforce the rules of hooks, and readers know the function may hold state or effects.\n\nWhen should you write a custom hook? When the same logic repeats across components, like `useOnlineStatus` or `useLocalStorage`, or to give a complex part of a component a clear name.\n\nIf the function calls no hooks, it is a normal function and does not need the `use` prefix.",
      },
      mistake: {
        ar: "الظن أن الـ custom hook مثل store عام يحفظ قيمة واحدة لكل التطبيق. كل استدعاء له نسخته الخاصة. للمشاركة تحتاج Context أو مكتبة state.",
        en: "Thinking a custom hook works like a global store with one value for the whole app. Every call has its own copy. To share, you need Context or a state library.",
      },
    },
    sources: ["https://react.dev/learn/reusing-logic-with-custom-hooks"],
  },
  {
    id: "react-rules-of-hooks",
    topic: "react-refs-hooks",
    level: "mid",
    prompt: {
      ar: "نعرض `<Profile showBio={false} />`، ثم نغيّرها إلى `showBio={true}`. في هذا الكود خطأ: ما الخطأ الذي يرميه React؟ ولماذا؟",
      en: "We render `<Profile showBio={false} />`, then change it to `showBio={true}`. This code has a bug: what error does React throw? And why?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

export default function Profile({ showBio }) {
  const [name] = useState("Sara");

  if (showBio) {
    const [bio] = useState("Frontend developer");
    return <p>{name}: {bio}</p>;
  }

  return <p>{name}</p>;
}`,
    },
    output: "Rendered more hooks than during the previous render.",
    answer: {
      short: {
        ar: "React لا يعرف الـ hooks بأسمائها، بل بترتيب استدعائها: أول `useState` ثم الثاني وهكذا. في أول render استُدعي hook واحد، وفي الثاني اثنان، فاختل الترتيب ورمى React خطأ. لذلك القاعدة: استدعِ الـ hooks في أعلى المكوّن دائمًا، وليس داخل `if` أو حلقة أو بعد `return` مبكر. والشرط يكون داخل الـ hook أو في العرض.",
        en: "React does not know hooks by name, only by the order they are called: the first `useState`, then the second, and so on. The first render called one hook and the second called two, so the order broke and React threw an error. Hence the rule: always call hooks at the top level of the component, never inside an `if`, a loop, or after an early `return`. Put the condition inside the hook or in the JSX.",
      },
      deep: {
        ar: "React يحفظ الـ state الخاص بكل مكوّن في قائمة مرتبة. في كل render يقرأ أول قيمة لأول hook، والثانية للثاني. إذا تغيّر عدد الـ hooks أو ترتيبها يحصل الـ hook على state خاص بـ hook آخر، أو يرمي React خطأ كما هنا.\n\nالإصلاح: `const [bio] = useState(\"Frontend developer\")` في الأعلى، ثم `if (showBio)` في العرض فقط.\n\nأداة الـ lint `eslint-plugin-react-hooks` تكتشف هذا الخطأ قبل التشغيل. واستثناء وحيد في React 19: `use` يمكن استدعاؤه داخل الشروط.",
        en: "React stores each component's state in an ordered list. On every render it hands the first value to the first hook, the second to the second. If the number or order of hooks changes, a hook gets someone else's state, or React throws, as here.\n\nThe fix: `const [bio] = useState(\"Frontend developer\")` at the top, then `if (showBio)` in the rendering only.\n\nThe `eslint-plugin-react-hooks` lint rule catches this before you run anything. One exception in React 19: `use` can be called inside conditions.",
      },
      mistake: {
        ar: "وضع `return` مبكر قبل بعض الـ hooks، مثل `if (!user) return null;` ثم `useEffect` بعده. هذا نفس الخطأ: في بعض الـ renders لا يصل التنفيذ إلى الـ hook. اجعل كل الـ hooks قبل أي `return`.",
        en: "An early `return` before some hooks, like `if (!user) return null;` followed by a `useEffect`. It is the same bug: on some renders the code never reaches the hook. Put every hook before any `return`.",
      },
    },
    sources: [
      "https://react.dev/reference/rules/rules-of-hooks",
      "https://react.dev/reference/react/use",
    ],
  },
];
