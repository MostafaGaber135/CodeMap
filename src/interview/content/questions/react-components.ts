import type { Question } from "../types";

// Station: Components, props and keys. Written for CodeMap; every `output` is checked by
// react-samples.test.ts, which renders the code and repeats what the prompt describes.

export const reactComponents: Question[] = [
  {
    id: "react-props-children",
    topic: "react-components",
    level: "junior",
    prompt: {
      ar: "ماذا تعرض الشاشة؟ من أين تأتي `children`، وماذا يحدث عندما لا نمرر `title`؟",
      en: "What does the screen show? Where does `children` come from, and what happens when no `title` is passed?",
    },
    code: {
      language: "jsx",
      source: `function Card({ title = "Untitled", children }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <>
      <Card title="Profile">
        <p>Sara, frontend developer</p>
      </Card>
      <Card>
        <p>No title given</p>
      </Card>
    </>
  );
}`,
    },
    output: "Profile\nSara, frontend developer\nUntitled\nNo title given",
    answer: {
      short: {
        ar: "المكوّن دالة تستلم كائنًا واحدًا اسمه props. ما نكتبه بين وسمي الفتح والإغلاق، مثل `<Card>...</Card>`، يصل في prop خاصة اسمها `children`. والقيمة الافتراضية نكتبها كقيمة افتراضية عادية في destructuring، فتظهر `Untitled` عندما لا نمرر `title`. والـ props للقراءة فقط: المكوّن لا يغيّرها.",
        en: "A component is a function that receives one object, its props. Whatever you write between the opening and closing tags, like `<Card>...</Card>`, arrives in a special prop called `children`. A default value is just a normal destructuring default, so `Untitled` shows when no `title` is passed. Props are read-only: the component never changes them.",
      },
      deep: {
        ar: "`children` يجعل المكوّن مثل إطار: `Card` لا يعرف ماذا بداخله، فقط يحدد مكانه. هذا أساس مكوّنات مثل `Modal` و`Layout`.\n\nالقيمة الافتراضية تُستخدم فقط عندما تكون الـ prop غير موجودة أو `undefined`. إذا مررنا `title={null}` فلن تُستخدم.\n\nفي React 19 أُزيلت `defaultProps` من مكوّنات الدوال، والطريقة الموصى بها هي القيم الافتراضية في destructuring كما هنا. الـ class components ما زالت تدعم `defaultProps`.",
        en: "`children` turns a component into a frame: `Card` does not know what is inside it, it only decides where it goes. That is the basis of components like `Modal` and `Layout`.\n\nThe default is used only when the prop is missing or `undefined`. If we pass `title={null}`, it is not used.\n\nReact 19 removed `defaultProps` for function components; the recommended way is destructuring defaults, as here. Class components still support `defaultProps`.",
      },
      mistake: {
        ar: "تعديل prop داخل المكوّن، مثل `props.title = title.trim()`. الـ props ملك المكوّن الأب، وتعديلها يكسر فكرة أن المكوّن دالة نقية. احسب قيمة جديدة في متغير، أو اطلب من الأب أن يغيّرها.",
        en: "Changing a prop inside the component, like `props.title = title.trim()`. Props belong to the parent, and changing them breaks the idea of a component as a pure function. Compute a new value in a variable, or ask the parent to change it.",
      },
    },
    sources: [
      "https://react.dev/learn/passing-props-to-a-component",
      "https://react.dev/blog/2024/04/25/react-19-upgrade-guide",
    ],
  },
  {
    id: "react-index-key",
    topic: "react-components",
    level: "mid",
    prompt: {
      ar: "ضغط المستخدم على `+` بجانب Sara مرة، ثم على `Add Lina`. ماذا تعرض القائمة؟ لماذا انتقل الإعجاب إلى Lina، وكيف تصلحه؟",
      en: "The user clicks `+` next to Sara once, then `Add Lina`. What does the list show? Why did the like move to Lina, and how do you fix it?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

function Row({ name }) {
  const [likes, setLikes] = useState(0);
  return (
    <li>
      <span>{name}: {likes}</span>
      <button onClick={() => setLikes(likes + 1)}>+</button>
    </li>
  );
}

export default function List() {
  const [names, setNames] = useState(["Sara", "Omar"]);
  return (
    <>
      <button onClick={() => setNames(["Lina", ...names])}>Add Lina</button>
      <ul>
        {names.map((name, index) => (
          <Row key={index} name={name} />
        ))}
      </ul>
    </>
  );
}`,
    },
    output: "Lina: 1\nSara: 0\nOmar: 0",
    answer: {
      short: {
        ar: "React يربط الـ state بالمكوّن عن طريق الـ `key`. مع `key={index}` كان Sara هو العنصر رقم `0`، وبعد إضافة Lina في البداية أصبحت Lina هي رقم `0`. فأعطاها React الـ state الذي كان لـ Sara، وظهر الإعجاب عندها. الحل: key ثابت يميز العنصر نفسه، مثل `key={name}` أو `id` من البيانات.",
        en: "React ties state to a component through its `key`. With `key={index}`, Sara was item `0`, and after Lina was added at the start, Lina became item `0`. So React gave her the state that belonged to Sara, and the like showed up on her. The fix is a stable key that identifies the item itself, like `key={name}` or an `id` from the data.",
      },
      deep: {
        ar: "عند كل render يقارن React القائمة الجديدة بالقديمة بالـ keys. إذا وجد نفس الـ key يعتبره نفس المكوّن، فيحتفظ بالـ state وعناصر الـ DOM، ويغيّر الـ props فقط.\n\nمع الـ index كـ key، الإضافة في البداية أو الحذف أو الترتيب يغيّر رقم كل عنصر، فينتقل الـ state وقيم الحقول وحالة الـ focus إلى عناصر خطأ.\n\nالـ index مقبول فقط إذا كانت القائمة لا تتغير ترتيبًا ولا حذفًا ولا إضافة، وعناصرها بدون state. ولا تستخدم `Math.random()`، لأنها تعطي key جديدًا في كل render فيُعاد إنشاء كل العناصر.",
        en: "On every render, React matches the new list to the old one by key. If it finds the same key, it treats it as the same component: it keeps the state and DOM elements and only updates the props.\n\nWith the index as the key, adding to the start, deleting or reordering changes every item's number, so state, field values and focus move to the wrong items.\n\nThe index is fine only if the list never reorders, deletes or inserts, and its items have no state. Never use `Math.random()`: it gives a new key on every render, so every item is recreated.",
      },
      mistake: {
        ar: "الظن أن الـ key مجرد شرط لإسكات تحذير React في الـ console. هو جزء من هوية المكوّن، والاختيار الخطأ يسبب أخطاء حقيقية مثل ظهور نص مكتوب في الحقل الخطأ.",
        en: "Thinking the key is just there to silence a React warning in the console. It is part of the component's identity, and a bad choice causes real bugs, like typed text appearing in the wrong field.",
      },
    },
    sources: [
      "https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key",
      "https://react.dev/learn/preserving-and-resetting-state",
    ],
  },
  {
    id: "react-and-zero",
    topic: "react-components",
    level: "junior",
    prompt: {
      ar: "نعرض `<Inbox messages={[]} />`. في هذا الكود خطأ: ماذا يظهر على الشاشة؟ ولماذا؟",
      en: "We render `<Inbox messages={[]} />`. This code has a bug: what appears on the screen? And why?",
    },
    code: {
      language: "jsx",
      source: `export default function Inbox({ messages }) {
  return (
    <div>
      <h2>Inbox</h2>
      {messages.length && <p>You have {messages.length} messages</p>}
    </div>
  );
}`,
    },
    output: "Inbox\n0",
    answer: {
      short: {
        ar: "يظهر الرقم `0` تحت العنوان. `a && b` يرجع `a` إذا كانت falsy، فالتعبير هنا يرجع `0` وليس `false`. وReact لا يعرض `false` و`null` و`undefined`، لكنه يعرض الأرقام، ومنها الصفر. الحل أن يكون الشرط `boolean` حقيقيًا: `messages.length > 0 && ...`، أو استخدام ternary.",
        en: "The number `0` appears under the heading. `a && b` returns `a` when it is falsy, so the expression returns `0`, not `false`. React renders nothing for `false`, `null` and `undefined`, but it does render numbers, including zero. The fix is a real `boolean` condition: `messages.length > 0 && ...`, or a ternary.",
      },
      deep: {
        ar: "الـ `&&` في JavaScript لا يرجع `true` أو `false` بالضرورة؛ يرجع أحد الطرفين. إذا كان الأول falsy يرجعه كما هو، وإلا يرجع الثاني.\n\nReact يتجاهل `true` و`false` و`null` و`undefined` داخل الـ JSX، لذلك تعمل `isOpen && <Modal />` بشكل صحيح. المشكلة تظهر فقط مع القيم الـ falsy التي يمكن عرضها: `0` والنص الفارغ `\"\"` و`NaN`.\n\nالكتابة الأوضح للحالتين: `messages.length > 0 ? <p>...</p> : <p>No messages</p>`.",
        en: "In JavaScript, `&&` does not necessarily return `true` or `false`; it returns one of its sides. If the first is falsy, it returns it as is; otherwise it returns the second.\n\nReact ignores `true`, `false`, `null` and `undefined` in JSX, which is why `isOpen && <Modal />` works. The problem appears only with falsy values that can be displayed: `0`, the empty string `\"\"` and `NaN`.\n\nThe clearer way to handle both cases: `messages.length > 0 ? <p>...</p> : <p>No messages</p>`.",
      },
      mistake: {
        ar: "حل المشكلة بـ `!!messages.length && ...` صحيح، لكنه أقل وضوحًا من `messages.length > 0`. والخطأ الأكبر هو عدم ملاحظة المشكلة، لأنها لا تظهر إلا عندما تكون القائمة فارغة.",
        en: "Fixing it with `!!messages.length && ...` works, but is less clear than `messages.length > 0`. The bigger mistake is not noticing the bug at all, because it shows only when the list is empty.",
      },
    },
    sources: ["https://react.dev/learn/conditional-rendering#logical-and-operator-"],
  },
  {
    id: "react-nested-component",
    topic: "react-components",
    level: "mid",
    prompt: {
      ar: "ضغط المستخدم على الزر مرتين، ثم كتب حرفًا في الحقل. ماذا يعرض الزر بعد كل خطوة؟ أين الخطأ؟",
      en: "The user clicks the button twice, then types a letter in the field. What does the button show after each step? Where is the bug?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

export default function Form() {
  const [text, setText] = useState("");

  function Counter() {
    const [count, setCount] = useState(0);
    return <button onClick={() => setCount(count + 1)}>Clicked {count}</button>;
  }

  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <Counter />
    </>
  );
}`,
    },
    output: "Clicked 2\nClicked 0",
    answer: {
      short: {
        ar: "بعد الضغطتين يعرض `Clicked 2`، لكن بعد الكتابة يرجع إلى `Clicked 0`. السبب أن `Counter` معرّف داخل `Form`، فكل render لـ `Form` ينشئ دالة `Counter` جديدة. React يرى نوع مكوّن جديدًا في نفس المكان، فيحذف القديم مع الـ state الخاص به وينشئ واحدًا جديدًا. الحل: تعريف المكوّنات دائمًا في أعلى الملف، خارج المكوّنات الأخرى.",
        en: "After two clicks it shows `Clicked 2`, but after typing it goes back to `Clicked 0`. The reason is that `Counter` is defined inside `Form`, so every render of `Form` creates a new `Counter` function. React sees a new component type in the same place, so it throws away the old one, state included, and creates a fresh one. The fix: always define components at the top level of the file, outside other components.",
      },
      deep: {
        ar: "React يحتفظ بالـ state إذا بقي نفس نوع المكوّن في نفس المكان من الشجرة. والنوع هنا هو الدالة نفسها، أي المرجع. دالتان بنفس الكود مختلفتان بالنسبة لـ React.\n\nالكتابة في الحقل تغيّر state في `Form`، فيُعاد تشغيل `Form`، وتُنشأ `Counter` جديدة.\n\nنفس المشكلة تسبب فقدان الـ focus في حقول الإدخال، وهي من أكثر الأخطاء المحيرة للمبتدئين. إذا احتاج المكوّن الداخلي بيانات من الأب، مررها له كـ props.",
        en: "React keeps state when the same component type stays in the same place in the tree. The type here is the function itself, its reference. Two functions with identical code are different to React.\n\nTyping in the field changes state in `Form`, so `Form` runs again and a new `Counter` is created.\n\nThe same problem makes input fields lose focus, one of the most confusing bugs for beginners. If the inner component needs data from the parent, pass it as props.",
      },
      mistake: {
        ar: "تعريف مكوّن داخل آخر لأنه «يحتاج متغيرات الأب». الطريقة الصحيحة هي تمرير هذه المتغيرات كـ props إلى مكوّن معرّف في أعلى الملف.",
        en: "Defining a component inside another because it \"needs the parent's variables\". The right way is to pass those variables as props to a component defined at the top level.",
      },
    },
    sources: ["https://react.dev/learn/preserving-and-resetting-state#different-components-at-the-same-position-reset-state"],
  },
  {
    id: "react-lifting-state",
    topic: "react-components",
    level: "junior",
    prompt: {
      ar: "ضغط المستخدم على `Show` تحت Returns. ماذا تعرض الشاشة؟ ولماذا وضعنا الـ state في `Accordion` وليس في كل `Panel`؟",
      en: "The user clicks `Show` under Returns. What does the screen show? And why is the state in `Accordion` rather than in each `Panel`?",
    },
    code: {
      language: "jsx",
      source: `import { useState } from "react";

function Panel({ title, isOpen, onOpen }) {
  return (
    <section>
      <h3>{title}</h3>
      {isOpen ? <p>{title} details</p> : <button onClick={onOpen}>Show</button>}
    </section>
  );
}

export default function Accordion() {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <>
      <Panel title="Shipping" isOpen={openIndex === 0} onOpen={() => setOpenIndex(0)} />
      <Panel title="Returns" isOpen={openIndex === 1} onOpen={() => setOpenIndex(1)} />
    </>
  );
}`,
    },
    output: "Shipping: Show\nReturns: Returns details",
    answer: {
      short: {
        ar: "تُفتح Returns وتُغلق Shipping، لأن لوحة واحدة فقط تكون مفتوحة. لو كان لكل `Panel` الـ state الخاص به، فلن تعرف اللوحة الأولى أن الثانية فُتحت. لذلك رفعنا الـ state إلى أقرب أب مشترك، `Accordion`، وهو يمرر `isOpen` ودالة `onOpen` لكل لوحة. هذا اسمه lifting state up.",
        en: "Returns opens and Shipping closes, because only one panel is open at a time. If each `Panel` had its own state, the first panel would not know the second had opened. So the state moved up to the closest common parent, `Accordion`, which passes `isOpen` and an `onOpen` function to each panel. That is lifting state up.",
      },
      deep: {
        ar: "القاعدة: كل قطعة state لها مالك واحد، وهو أقرب مكوّن يحتاجها هو ومن تحته. عندما يحتاج مكوّنان أخوان نفس المعلومة، ننقلها إلى الأب.\n\nبعد الرفع يصبح `Panel` مكوّنًا controlled: يعرض ما يأتيه في الـ props، ويطلب التغيير عن طريق دالة. هذا يجعله أسهل في الاختبار وإعادة الاستخدام.\n\nإذا أصبح الـ state بعيدًا جدًا عن المكوّنات التي تستخدمه، ونمرره عبر طبقات كثيرة، فهنا قد يفيد Context.",
        en: "The rule: every piece of state has one owner, the closest component that needs it, along with everything below it. When two sibling components need the same information, move it to their parent.\n\nAfter lifting, `Panel` is a controlled component: it shows what it gets in props and asks for changes through a function. That makes it easier to test and reuse.\n\nIf the state ends up far from the components that use it, passed through many layers, that is when Context can help.",
      },
      mistake: {
        ar: "نسخ نفس الـ state في المكوّنين ومحاولة مزامنتهما بـ `useEffect`. هذا يسبب renders إضافية وحالات تختلف فيها النسختان. اجعل للمعلومة مكانًا واحدًا.",
        en: "Copying the same state into both components and trying to keep them in sync with `useEffect`. It causes extra renders and moments where the two copies disagree. Give the information one home.",
      },
    },
    sources: ["https://react.dev/learn/sharing-state-between-components"],
  },
];
