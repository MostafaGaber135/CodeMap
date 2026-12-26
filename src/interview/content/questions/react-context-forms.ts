import type { Question } from "../types";

// Station: Context, server state and forms. Written for CodeMap; every `output` is checked by
// react-samples.test.ts, which renders the code and repeats what the prompt describes.

export const reactContextForms: Question[] = [
  {
    id: "react-context-default",
    topic: "react-context-forms",
    level: "junior",
    prompt: {
      ar: "ماذا تعرض الشاشة؟ من أين يأخذ كل `Badge` قيمته؟",
      en: "What does the screen show? Where does each `Badge` get its value from?",
    },
    code: {
      language: "jsx",
      source: `import { createContext, useContext } from "react";

const ThemeContext = createContext("light");

function Badge() {
  const theme = useContext(ThemeContext);
  return <p>{theme}</p>;
}

export default function App() {
  return (
    <>
      <Badge />
      <ThemeContext value="dark">
        <Badge />
        <ThemeContext value="blue">
          <Badge />
        </ThemeContext>
      </ThemeContext>
    </>
  );
}`,
    },
    output: "light\ndark\nblue",
    answer: {
      short: {
        ar: "`useContext` يأخذ القيمة من أقرب provider فوق المكوّن في الشجرة. الأول ليس داخل أي provider، فيأخذ القيمة الافتراضية من `createContext`، وهي `light`. الثاني داخل `dark`. والثالث داخل provider أقرب قيمته `blue`، فيغطي الخارجي. Context يمرر قيمة لأي مكوّن في الأسفل بدون تمريرها كـ props في كل طبقة.",
        en: "`useContext` takes the value from the nearest provider above the component in the tree. The first badge is inside no provider, so it gets the default from `createContext`, `light`. The second is inside `dark`. The third is inside a closer provider, `blue`, which overrides the outer one. Context passes a value to any component below without passing it as props through every layer.",
      },
      deep: {
        ar: "منذ React 19 يمكن استخدام الـ context نفسه كـ provider: `<ThemeContext value=\"dark\">`. في الإصدارات السابقة نكتب `<ThemeContext.Provider value=\"dark\">`، وما زالت تعمل.\n\nالقيمة الافتراضية لا تُستخدم إلا عندما لا يوجد provider فوق المكوّن أبدًا. كثير من الفرق تضع `null` كقيمة افتراضية، وتكتب hook مثل `useTheme` يرمي خطأ واضحًا إذا استُخدم خارج الـ provider.\n\nContext مناسب لقيم يحتاجها كثير من المكوّنات ولا تتغير كثيرًا: الـ theme واللغة والمستخدم الحالي.",
        en: "Since React 19 you can use the context itself as the provider: `<ThemeContext value=\"dark\">`. In earlier versions you write `<ThemeContext.Provider value=\"dark\">`, which still works.\n\nThe default value is used only when there is no provider above the component at all. Many teams use `null` as the default and write a hook like `useTheme` that throws a clear error when used outside the provider.\n\nContext suits values that many components need and that do not change often: the theme, the language, the current user.",
      },
      mistake: {
        ar: "استخدام Context لكل state في التطبيق لتجنب تمرير الـ props. أحيانًا تمرير props لطبقتين أوضح، أو تمرير المكوّن نفسه كـ `children`. Context يجعل تتبع مصدر البيانات أصعب.",
        en: "Using Context for all state in the app to avoid passing props. Sometimes passing props two levels is clearer, or passing the component itself as `children`. Context makes it harder to trace where data comes from.",
      },
    },
    sources: [
      "https://react.dev/reference/react/useContext",
      "https://react.dev/reference/react/createContext#provider",
    ],
  },
  {
    id: "react-context-rerender",
    topic: "react-context-forms",
    level: "mid",
    prompt: {
      ar: "نعرض `App`، ثم نضغط الزر مرة (بدون `StrictMode`). ماذا يُطبع؟ لماذا يعيد `Avatar` الـ render رغم `memo`، ورغم أن `user` لم يتغير؟",
      en: "We render `App`, then click the button once (without `StrictMode`). What is printed? Why does `Avatar` re-render despite `memo`, when `user` did not change?",
    },
    code: {
      language: "jsx",
      source: `import { createContext, memo, useContext, useState } from "react";

const UserContext = createContext(null);

const Avatar = memo(function Avatar() {
  const { user } = useContext(UserContext);
  console.log("Avatar render");
  return <p>{user}</p>;
});

export default function App() {
  const [user] = useState("Sara");
  const [count, setCount] = useState(0);

  return (
    <UserContext value={{ user }}>
      <button onClick={() => setCount(count + 1)}>Clicked {count}</button>
      <Avatar />
    </UserContext>
  );
}`,
    },
    output: "Avatar render\nAvatar render",
    answer: {
      short: {
        ar: "كل render لـ `App` ينشئ كائنًا جديدًا `{ user }` في الـ `value`. React يقارن قيمة الـ context بـ `Object.is`، فيرى قيمة جديدة، ويعيد render لكل مكوّن يقرأ هذا الـ context، و`memo` لا يمنع ذلك. الحل: `const value = useMemo(() => ({ user }), [user])`، فيبقى نفس الكائن حتى يتغير `user`.",
        en: "Every render of `App` creates a new `{ user }` object for the `value`. React compares context values with `Object.is`, sees a new value, and re-renders every component that reads this context; `memo` does not stop that. The fix: `const value = useMemo(() => ({ user }), [user])`, so the object stays the same until `user` changes.",
      },
      deep: {
        ar: "`memo` يقارن الـ props فقط. أما قراءة context تغيّرت قيمته فتسبب render دائمًا، بغض النظر عن `memo`.\n\nمع context كبير يحتوي قيمًا كثيرة، أي تغيير في قيمة واحدة يعيد render لكل من يقرأه. الحلول: تقسيمه إلى عدة contexts، مثل context للبيانات وآخر للدوال التي تغيّرها، أو استخدام مكتبة state تسمح بالاشتراك في جزء محدد.\n\nإذا كانت القيمة بسيطة، مثل نص، فلا مشكلة، لأن نفس النص يساوي نفسه.\n\nفي التطوير مع `StrictMode` يستدعي React كل مكوّن مرتين في كل render، فيظهر كل سطر مطبوع أثناء الـ render مرتين. لذلك السؤال بدون `StrictMode`.",
        en: "`memo` compares props only. Reading a context whose value changed always causes a render, `memo` or not.\n\nWith a big context holding many values, any change to one value re-renders everyone who reads it. The fixes: split it into several contexts, such as one for data and one for the functions that change it, or use a state library that lets components subscribe to one part.\n\nIf the value is a primitive, like a string, there is no problem, because the same string is equal to itself.\n\nIn development with `StrictMode`, React calls each component twice per render, so every line logged during render appears twice. That is why the question says without `StrictMode`.",
      },
      mistake: {
        ar: "إضافة `memo` لكل المكوّنات لحل بطء سببه context قيمته كائن جديد في كل render. السبب هو الكائن الجديد، و`memo` لا يفيد مع الـ context.",
        en: "Adding `memo` to every component to fix slowness caused by a context whose value is a new object on every render. The cause is the new object, and `memo` does not help with context.",
      },
    },
    sources: [
      "https://react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions",
      "https://react.dev/reference/react/memo#updating-a-memoized-component-using-a-context",
    ],
  },
  {
    id: "react-controlled-input",
    topic: "react-context-forms",
    level: "junior",
    prompt: {
      ar: "حاول المستخدم أن يكتب `Omar` في الحقل. في هذا الكود خطأ: ماذا يبقى في الحقل وفي السطر تحته؟ وكيف تصلحه؟",
      en: "The user tries to type `Omar` into the field. This code has a bug: what stays in the field and in the line below it? And how do you fix it?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

export default function NameForm() {
  const [name, setName] = useState("Sara");

  return (
    <form>
      <input value={name} />
      <p>Hello {name}</p>
    </form>
  );
}`,
    },
    output: 'field: "Sara"\nHello Sara',
    answer: {
      short: {
        ar: "الحقل controlled: قيمته تأتي من الـ state عن طريق `value`. لكن لا يوجد `onChange` يغيّر الـ state، فيرجع React الحقل إلى `Sara` بعد كل حرف، ويبدو الحقل مقفلًا. React يطبع أيضًا تحذيرًا في الـ console أثناء التطوير. الحل: `onChange={(e) => setName(e.target.value)}`، أو `defaultValue` إذا أردت حقلًا uncontrolled.",
        en: "The field is controlled: its value comes from state through `value`. But there is no `onChange` to update the state, so React puts the field back to `Sara` after every keystroke, and it looks locked. React also logs a warning in the console during development. The fix: `onChange={(e) => setName(e.target.value)}`, or `defaultValue` if you want an uncontrolled field.",
      },
      deep: {
        ar: "في الحقل الـ controlled يكون الـ state هو مصدر الحقيقة الوحيد. هذا يسمح بالتحقق أثناء الكتابة، وتعديل النص مثل تحويله إلى حروف كبيرة، وتفعيل زر الإرسال حسب القيمة.\n\nفي الحقل الـ uncontrolled يحتفظ الـ DOM بالقيمة، ونقرؤها عند الحاجة: من `ref`، أو من `FormData` عند الإرسال. هذا أبسط للنماذج التي لا تحتاج تفاعلًا أثناء الكتابة.\n\nفي React 19 يمكن تمرير دالة إلى `action` في الـ `<form>`، فتستلم `FormData` مباشرة عند الإرسال.",
        en: "In a controlled field, state is the single source of truth. That allows validation as you type, transforming the text, such as upper-casing it, and enabling the submit button based on the value.\n\nIn an uncontrolled field the DOM keeps the value and you read it when needed: from a `ref`, or from `FormData` on submit. That is simpler for forms that need no interaction while typing.\n\nIn React 19 you can pass a function to a `<form>`'s `action`, and it receives the `FormData` directly on submit.",
      },
      mistake: {
        ar: "البدء بـ `value={undefined}` ثم تغييرها إلى نص لاحقًا، مثل `value={user?.name}` قبل وصول البيانات. الحقل يتحول من uncontrolled إلى controlled، وReact يحذر من ذلك. ابدأ بنص فارغ: `value={user?.name ?? \"\"}`.",
        en: "Starting with `value={undefined}` and switching to a string later, like `value={user?.name}` before the data arrives. The field switches from uncontrolled to controlled, and React warns about it. Start with an empty string: `value={user?.name ?? \"\"}`.",
      },
    },
    sources: [
      "https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable",
      "https://react.dev/reference/react-dom/components/form",
    ],
  },
  {
    id: "react-server-state",
    topic: "react-context-forms",
    level: "mid",
    prompt: {
      ar: "نعرض `<UserCard id={1} />` وننتظر، ثم نغيّرها إلى `id={0}` وننتظر. ماذا تعرض الشاشة في كل مرحلة؟ لماذا يحتاج server state معاملة مختلفة عن الـ state العادي؟",
      en: "We render `<UserCard id={1} />` and wait, then change it to `id={0}` and wait. What does the screen show at each stage? Why does server state need different handling from normal state?",
    },
    code: {
      language: "jsx",
      source: `import { useEffect, useState } from "react";

function loadUser(id) {
  return new Promise((resolve, reject) =>
    setTimeout(() => (id > 0 ? resolve({ name: "Sara" }) : reject(new Error("Not found"))), 10)
  );
}

function useUser(id) {
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    let ignore = false;
    setState({ status: "loading" });
    loadUser(id).then(
      (user) => !ignore && setState({ status: "done", user }),
      (error) => !ignore && setState({ status: "error", message: error.message })
    );
    return () => {
      ignore = true;
    };
  }, [id]);

  return state;
}

export default function UserCard({ id }) {
  const state = useUser(id);
  if (state.status === "loading") return <p>Loading…</p>;
  if (state.status === "error") return <p>Error: {state.message}</p>;
  return <p>{state.user.name}</p>;
}`,
    },
    output: "Loading…\nSara\nLoading…\nError: Not found",
    answer: {
      short: {
        ar: "تظهر `Loading…` ثم `Sara`، وبعد تغيير `id` تظهر `Loading…` ثم رسالة الخطأ. الـ server state نسخة من بيانات يملكها الخادم: تصل بعد وقت، وقد تفشل، وقد تصبح قديمة. لذلك نحتاج حالات تحميل وخطأ، ونتجاهل الردود القديمة بالـ cleanup. وفي التطبيقات الكبيرة نستخدم مكتبة مثل TanStack Query أو أدوات الـ framework، لأنها تضيف التخزين المؤقت وإعادة الجلب.",
        en: "It shows `Loading…` then `Sara`, and after `id` changes, `Loading…` then the error. Server state is a copy of data the server owns: it arrives later, it can fail, and it can go stale. So we need loading and error states, and we ignore old responses with the cleanup. In bigger apps we use a library like TanStack Query or the framework's tools, because they add caching and refetching.",
      },
      deep: {
        ar: "جمع الحالة في كائن واحد بـ `status` يمنع حالات مستحيلة، مثل `loading` و`error` معًا. والـ custom hook يخفي التفاصيل عن المكوّن، فيقرأ `UserCard` الحالة فقط.\n\nما تضيفه مكتبات server state: مشاركة نفس البيانات بين المكوّنات بدل طلبها مرتين، وتخزينها مؤقتًا، وتحديثها عند العودة إلى التبويب، وإعادة المحاولة عند الفشل.\n\nفي React 19 هناك أيضًا `use(promise)` مع `Suspense`، حيث يعرض `Suspense` حالة التحميل. لكن الـ promise يجب أن يأتي من مكان يحفظه، مثل الـ framework، وليس أن يُنشأ في كل render.",
        en: "Keeping the state in one object with a `status` rules out impossible states, like `loading` and `error` at the same time. The custom hook hides the details, so `UserCard` only reads the state.\n\nWhat server-state libraries add: sharing the same data between components instead of fetching it twice, caching it, refreshing it when you return to the tab, and retrying on failure.\n\nReact 19 also has `use(promise)` with `Suspense`, where `Suspense` shows the loading state. But the promise must come from somewhere that keeps it, such as the framework, not be created on every render.",
      },
      mistake: {
        ar: "نسخ بيانات الخادم في state عام مثل Context أو Redux ثم نسيان أنها قد تكون قديمة، بدون حالة تحميل أو خطأ أو طريقة لإعادة الجلب. بيانات الخادم ليست مثل state الواجهة، مثل قائمة مفتوحة أو مغلقة.",
        en: "Copying server data into global state like Context or Redux and forgetting it can go stale, with no loading or error state and no way to refetch. Server data is not like UI state, such as whether a menu is open.",
      },
    },
    sources: [
      "https://react.dev/learn/synchronizing-with-effects#fetching-data",
      "https://react.dev/learn/choosing-the-state-structure#avoid-contradictions-in-state",
      "https://react.dev/reference/react/use",
    ],
  },
];
