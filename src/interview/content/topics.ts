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
    title: { ar: "الأنواع والمقارنة", en: "Types and equality" },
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
    title: { ar: "قيمة this", en: "The value of this" },
    summary: {
      ar: "من يحدد `this`؟ طريقة استدعاء الدالة، وليس مكان كتابتها.",
      en: "What decides `this`? How the function is called, not where it is written.",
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
];
