import type { Question } from "../types";

// Station: State and rendering. Written for CodeMap; every `output` is checked by react-samples.test.ts.

export const reactState: Question[] = [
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
    sources: [
      "https://react.dev/learn/queueing-a-series-of-state-updates",
      "https://react.dev/learn/state-as-a-snapshot",
    ],
  },
  {
    id: "react-mutate-state",
    topic: "react-state",
    level: "junior",
    prompt: {
      ar: "ضغط المستخدم على `Add` مرة واحدة. في هذا الكود خطأ: ماذا تعرض الشاشة؟ ولماذا لا تتحدث؟",
      en: "The user clicks `Add` once. This code has a bug: what does the screen show? And why does it not update?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

export default function Todos() {
  const [todos, setTodos] = useState(["Learn JS", "Learn React"]);

  function add() {
    todos.push("Practise");
    setTodos(todos);
  }

  return (
    <>
      <button onClick={add}>Add</button>
      <p>{todos.length} todos</p>
    </>
  );
}`,
    },
    output: "2 todos",
    answer: {
      short: {
        ar: "تبقى الشاشة على `2 todos`. `push` غيّرت المصفوفة نفسها، ثم مررنا نفس المصفوفة إلى `setTodos`. React يقارن القيمة الجديدة بالقديمة بـ `Object.is`، فيجد نفس المرجع ويعتبر أنه لا شيء تغيّر، فلا يعمل render. الحل: إنشاء مصفوفة جديدة، مثل `setTodos([...todos, \"Practise\"])`.",
        en: "The screen stays at `2 todos`. `push` changed the array itself, then we passed that same array to `setTodos`. React compares the new value with the old one using `Object.is`, finds the same reference, decides nothing changed, and skips the render. The fix is a new array, like `setTodos([...todos, \"Practise\"])`.",
      },
      deep: {
        ar: "في React نعامل الـ state كأنه للقراءة فقط (immutable). بدل تعديل الكائن أو المصفوفة، ننشئ نسخة جديدة فيها التغيير. هكذا يكفي React أن يقارن المراجع ليعرف ما الذي تغيّر.\n\nالبدائل الشائعة: الإضافة `[...items, item]`، والحذف `items.filter(...)`، والتعديل `items.map(...)`. وتجنب `push` و`splice` و`sort` على الـ state مباشرة.\n\nالتعديل المباشر خطير حتى لو ظهر أنه يعمل، لأن أي render لاحق لسبب آخر سيعرض البيانات المعدلة فجأة، فيظهر الخطأ في مكان بعيد عن سببه.",
        en: "In React we treat state as read-only (immutable). Instead of changing the object or array, we create a new copy with the change. That way React only has to compare references to know what changed.\n\nThe usual replacements: add with `[...items, item]`, remove with `items.filter(...)`, change with `items.map(...)`. Avoid `push`, `splice` and `sort` on state directly.\n\nMutating is dangerous even when it seems to work, because any later render, for some other reason, suddenly shows the changed data, so the bug appears far from its cause.",
      },
      mistake: {
        ar: "حل المشكلة بإجبار React على الـ render بطرق أخرى، مثل state إضافي يتغير مع كل ضغطة. هذا يخفي المشكلة فقط؛ الحل الصحيح هو عدم تعديل الـ state مباشرة.",
        en: "Working around it by forcing a render some other way, like an extra state that changes on every click. That only hides the problem; the real fix is to stop mutating state.",
      },
    },
    sources: [
      "https://react.dev/learn/updating-arrays-in-state",
      "https://react.dev/reference/react/useState#setstate",
    ],
  },
  {
    id: "react-replace-object",
    topic: "react-state",
    level: "junior",
    prompt: {
      ar: "ضغط المستخدم على `Move`. في هذا الكود خطأ: ماذا تعرض الشاشة؟ أين ذهب الاسم؟",
      en: "The user clicks `Move`. This code has a bug: what does the screen show? Where did the name go?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

export default function Profile() {
  const [user, setUser] = useState({ name: "Sara", city: "Cairo" });

  return (
    <>
      <p>Name: {user.name}, city: {user.city}</p>
      <button onClick={() => setUser({ city: "Giza" })}>Move</button>
    </>
  );
}`,
    },
    output: "Name: , city: Giza",
    answer: {
      short: {
        ar: "يختفي الاسم: `Name: , city: Giza`. دالة الـ set في `useState` تستبدل القيمة كلها، ولا تدمج الكائن الجديد مع القديم. فأصبح الـ state هو `{ city: \"Giza\" }` فقط. الحل: نسخ الكائن القديم ثم تغيير الخاصية: `setUser({ ...user, city: \"Giza\" })`.",
        en: "The name disappears: `Name: , city: Giza`. The `useState` setter replaces the whole value; it does not merge the new object into the old one. So the state became just `{ city: \"Giza\" }`. The fix is to copy the old object and change one property: `setUser({ ...user, city: \"Giza\" })`.",
      },
      deep: {
        ar: "في الـ class components كان `this.setState` يدمج الكائن مع الـ state القديم، ومن هنا جاء هذا الخطأ عند الانتقال إلى الـ hooks.\n\nإذا كان التحديث يعتمد على القيمة السابقة، فصيغة الدالة أأمن: `setUser(prev => ({ ...prev, city }))`.\n\nللكائنات المتداخلة يجب نسخ كل مستوى يتغير: `{ ...user, address: { ...user.address, city } }`. وإذا تعقد ذلك، فكّر في تقسيم الـ state إلى عدة `useState`، أو في `useReducer`.",
        en: "In class components, `this.setState` merged the object into the old state, which is where this mistake comes from when moving to hooks.\n\nIf the update depends on the previous value, the updater form is safer: `setUser(prev => ({ ...prev, city }))`.\n\nFor nested objects, copy every level that changes: `{ ...user, address: { ...user.address, city } }`. If that gets complicated, consider splitting the state into several `useState` calls, or `useReducer`.",
      },
      mistake: {
        ar: "كتابة `user.city = \"Giza\"` ثم `setUser(user)` لتجنب فقدان الاسم. هذا تعديل مباشر لنفس الكائن، فلا يرى React أي تغيير ولا يعمل render.",
        en: "Writing `user.city = \"Giza\"` and then `setUser(user)` to avoid losing the name. That mutates the same object, so React sees no change and does not render.",
      },
    },
    sources: ["https://react.dev/learn/updating-objects-in-state"],
  },
  {
    id: "react-state-from-props",
    topic: "react-state",
    level: "mid",
    prompt: {
      ar: "ضغط المستخدم على `Sale`. في هذا الكود خطأ: ماذا يعرض `Price`؟ ولماذا لا يتغير السعر؟",
      en: "The user clicks `Sale`. This code has a bug: what does `Price` show? And why does the price not change?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

function Price({ amount }) {
  const [value] = useState(amount);
  return <p>Price: {value}</p>;
}

export default function Shop() {
  const [amount, setAmount] = useState(100);
  return (
    <>
      <button onClick={() => setAmount(80)}>Sale</button>
      <Price amount={amount} />
    </>
  );
}`,
    },
    output: "Price: 100",
    answer: {
      short: {
        ar: "يبقى السعر `100`. القيمة التي نمررها إلى `useState` تُستخدم فقط في أول render، وبعدها يتجاهلها React. لذلك عندما تتغير الـ prop `amount` لا يتغير `value`. الحل: لا تنسخ الـ prop في state؛ استخدم `amount` مباشرة. وإذا أردت قيمة مشتقة منها فاحسبها أثناء الـ render.",
        en: "The price stays at `100`. The value passed to `useState` is used only on the first render; after that React ignores it. So when the `amount` prop changes, `value` does not. The fix: do not copy a prop into state; use `amount` directly. If you need a value derived from it, compute it during render.",
      },
      deep: {
        ar: "نسخ الـ props في الـ state يصنع مصدرين لنفس المعلومة، ويختلفان عندما تتغير الـ prop. القاعدة: إذا كان يمكن حساب القيمة من الـ props أو من state آخر، فهي ليست state.\n\nأحيانًا نريد فعلًا قيمة أولية فقط، مثل حقل يبدأ بقيمة ثم يعدّله المستخدم. عندها نسمي الـ prop باسم يوضح ذلك، مثل `initialAmount`.\n\nوإذا أردت أن يبدأ المكوّن من جديد عندما تتغير قيمة معينة، فأعطه `key` بهذه القيمة.",
        en: "Copying props into state creates two sources for the same information, and they drift apart when the prop changes. The rule: if a value can be computed from props or other state, it is not state.\n\nSometimes you really want only a starting value, like a field that starts with a value the user then edits. Then name the prop to say so, like `initialAmount`.\n\nAnd if you want the component to start fresh whenever some value changes, give it a `key` with that value.",
      },
      mistake: {
        ar: "إصلاح المشكلة بـ `useEffect(() => setValue(amount), [amount])`. يعمل، لكنه يسبب render إضافيًا يظهر فيه السعر القديم لحظة، ويعقّد الكود. استخدام الـ prop مباشرة أبسط وأصح.",
        en: "Fixing it with `useEffect(() => setValue(amount), [amount])`. It works, but it causes an extra render where the old price flashes for a moment, and it complicates the code. Using the prop directly is simpler and correct.",
      },
    },
    sources: [
      "https://react.dev/reference/react/useState#parameters",
      "https://react.dev/learn/choosing-the-state-structure#avoid-redundant-state",
    ],
  },
  {
    id: "react-reset-with-key",
    topic: "react-state",
    level: "mid",
    prompt: {
      ar: "كتب المستخدم `Hi` في الحقلين، ثم ضغط `Switch`. ما قيمة كل حقل؟ لماذا احتفظ الأول بالنص ومُسح الثاني؟",
      en: "The user types `Hi` in both fields, then clicks `Switch`. What is in each field? Why does the first keep its text while the second is cleared?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

function Draft({ to }) {
  const [text, setText] = useState("");
  return (
    <label>
      To {to}: <input value={text} onChange={(e) => setText(e.target.value)} />
    </label>
  );
}

export default function Messenger() {
  const [to, setTo] = useState("Sara");
  return (
    <>
      <button onClick={() => setTo(to === "Sara" ? "Omar" : "Sara")}>Switch</button>
      <Draft to={to} />
      <Draft key={to} to={to} />
    </>
  );
}`,
    },
    output: 'first field: "Hi"\nsecond field: ""',
    answer: {
      short: {
        ar: "الحقل الأول يحتفظ بـ `Hi` لأنه نفس المكوّن في نفس المكان، تغيّرت الـ prop فقط، فيبقى الـ state. والثاني له `key={to}`، فعندما تتغير `to` يتغير الـ key، فيعتبره React مكوّنًا جديدًا: يحذف القديم مع الـ state الخاص به وينشئ واحدًا يبدأ من الصفر. هذه طريقة نظيفة لإعادة ضبط الـ state، مثلًا حتى لا تُرسل مسودة Sara إلى Omar.",
        en: "The first field keeps `Hi` because it is the same component in the same place; only the prop changed, so the state stays. The second has `key={to}`, so when `to` changes, the key changes and React treats it as a new component: it removes the old one, state included, and creates one that starts from scratch. It is a clean way to reset state, for example so Sara's draft is not sent to Omar.",
      },
      deep: {
        ar: "React يحتفظ بالـ state ما دام نفس نوع المكوّن في نفس المكان من الشجرة وبنفس الـ key. تغيير الـ key هو الطريقة الرسمية لقول «هذا شيء مختلف».\n\nالبديل الشائع والأسوأ هو `useEffect` يراقب `to` ويستدعي `setText(\"\")`. هذا يسبب render إضافيًا يظهر فيه النص القديم لحظة، وينسى غالبًا بعض الـ state.\n\nالـ key يعيد ضبط كل الـ state داخل المكوّن وكل أبنائه دفعة واحدة.",
        en: "React keeps state as long as the same component type stays in the same place in the tree with the same key. Changing the key is the official way to say \"this is something different\".\n\nThe common, worse alternative is a `useEffect` that watches `to` and calls `setText(\"\")`. It causes an extra render where the old text flashes, and it usually forgets some of the state.\n\nA key resets all the state inside the component and all its children in one go.",
      },
      mistake: {
        ar: "الظن أن `key` له معنى فقط داخل القوائم. يمكن استخدامه مع أي مكوّن لإعادة ضبطه، وهذا مقصود في تصميم React.",
        en: "Thinking `key` only means something inside lists. You can use it on any component to reset it, and React is designed for that.",
      },
    },
    sources: ["https://react.dev/learn/preserving-and-resetting-state#option-2-resetting-state-with-a-key"],
  },
];
