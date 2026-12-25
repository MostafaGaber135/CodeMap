import type { Topic, Track } from "./types";

export const tracks: Track[] = [
  { id: "javascript", name: "JavaScript" },
  // The React line branches off at Closures: hooks are closures.
  { id: "react", name: "React", branchesFrom: "closures" },
];

/** Stations in route order. */
export const topics: Topic[] = [
  {
    id: "types-equality",
    track: "javascript",
    title: { ar: "الأنواع والمقارنة", en: "Types and comparison" },
    summary: {
      ar: "كيف تقارن JavaScript القيم، ومتى تحوّل نوعها بدون أن تطلب منها.",
      en: "How JavaScript compares values, and when it converts their type without being asked.",
    },
  },
  {
    id: "closures",
    track: "javascript",
    title: { ar: "النطاق و Closures", en: "Scope and closures" },
    summary: {
      ar: "الدالة تتذكر المتغيرات التي حولها، حتى بعد أن ينتهي المكان الذي أنشأها.",
      en: "A function remembers the variables around it, even after the place that created it has finished.",
    },
  },
  {
    id: "this-binding",
    track: "javascript",
    title: { ar: "this والـ prototypes والـ classes", en: "this, prototypes and classes" },
    summary: {
      ar: "من يحدد `this`، وكيف يجد الكائن خاصية ليست فيه، وماذا تفعل `class` فعلًا.",
      en: "What decides `this`, how an object finds a property it does not have, and what `class` really does.",
    },
  },
  {
    id: "copying-arrays",
    track: "javascript",
    title: { ar: "النسخ والـ immutability ودوال المصفوفات", en: "Copying, immutability and array methods" },
    summary: {
      ar: "متى تنسخ القيمة ومتى تشارك نفس الكائن، وأي دوال المصفوفات تغيّر الأصل.",
      en: "When you copy a value and when you share the same object, and which array methods change the original.",
    },
  },
  {
    id: "event-loop",
    track: "javascript",
    title: { ar: "Event Loop", en: "Event loop" },
    summary: {
      ar: "ترتيب تنفيذ الكود المتزامن والـ microtasks والـ macrotasks.",
      en: "The order in which synchronous code, microtasks and macrotasks run.",
    },
  },
  {
    id: "promises-async",
    track: "javascript",
    title: { ar: "Promises و async/await", en: "Promises and async/await" },
    summary: {
      ar: "كيف تنتقل القيم والأخطاء في سلسلة promises، ومتى تنتظر بالتوازي أو بالتتابع.",
      en: "How values and errors travel through a promise chain, and when to wait in parallel or in sequence.",
    },
  },
  {
    id: "dom-events",
    track: "javascript",
    title: { ar: "DOM والأحداث والتخزين", en: "DOM, events and storage" },
    summary: {
      ar: "كيف ينتقل الحدث في الصفحة، ولماذا يفيد event delegation، وماذا يحفظ `localStorage`.",
      en: "How an event travels through the page, why event delegation helps, and what `localStorage` keeps.",
    },
  },
  {
    id: "react-components",
    track: "react",
    title: { ar: "المكوّنات والـ props والـ keys", en: "Components, props and keys" },
    summary: {
      ar: "المكوّن دالة تستلم props وترجع واجهة، والـ key يحدد هوية كل عنصر في القائمة.",
      en: "A component is a function that takes props and returns UI, and a key gives each list item its identity.",
    },
  },
  {
    id: "react-state",
    track: "react",
    title: { ar: "الحالة و Render", en: "State and rendering" },
    summary: {
      ar: "ماذا يحدث عند استدعاء `setState`، ولماذا لا تتغير القيمة فورًا.",
      en: "What happens when you call `setState`, and why the value does not change right away.",
    },
  },
  {
    id: "react-effects",
    track: "react",
    title: { ar: "useEffect والتنظيف", en: "useEffect and cleanup" },
    summary: {
      ar: "متى يعمل الـ effect، ومتى يعمل الـ cleanup، وبأي قيم.",
      en: "When the effect runs, when the cleanup runs, and with which values.",
    },
  },
  {
    id: "react-refs-hooks",
    track: "react",
    title: { ar: "Refs والـ memoization والـ custom hooks", en: "Refs, memoization and custom hooks" },
    summary: {
      ar: "قيم تبقى بين الـ renders بدون أن تسبب render، ومتى يفيد `memo`، وكيف تجمع منطقًا في hook.",
      en: "Values that survive renders without causing one, when `memo` helps, and how to package logic in a hook.",
    },
  },
  {
    id: "react-context-forms",
    track: "react",
    title: { ar: "Context وبيانات الخادم والنماذج", en: "Context, server state and forms" },
    summary: {
      ar: "مشاركة القيم بدون تمرير props في كل طبقة، وجلب البيانات بأمان، والنماذج.",
      en: "Sharing values without passing props through every layer, fetching data safely, and forms.",
    },
  },
];
