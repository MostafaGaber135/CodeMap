import type { Topic, Track } from "./types";

export const tracks: Track[] = [
  { id: "javascript", name: "JavaScript" },
  { id: "react", name: "React" },
];

/** Stations in route order. The React line branches off at "closures": hooks are closures. */
export const topics: Topic[] = [
  {
    id: "types-equality",
    track: "javascript",
    title: { ar: "الأنواع والمقارنة" },
    summary: { ar: "كيف تقارن JavaScript القيم، ومتى تحوّل نوعها بدون أن تطلب منها." },
  },
  {
    id: "closures",
    track: "javascript",
    title: { ar: "النطاق و Closures" },
    summary: { ar: "الدالة تتذكر المتغيرات التي حولها، حتى بعد أن ينتهي المكان الذي أنشأها." },
  },
  {
    id: "this-binding",
    track: "javascript",
    title: { ar: "قيمة this" },
    summary: { ar: "من يحدد `this`؟ طريقة استدعاء الدالة، وليس مكان كتابتها." },
  },
  {
    id: "event-loop",
    track: "javascript",
    title: { ar: "Event Loop" },
    summary: { ar: "ترتيب تنفيذ الكود المتزامن والـ microtasks والـ macrotasks." },
  },
  {
    id: "react-state",
    track: "react",
    title: { ar: "الحالة و Render" },
    summary: { ar: "ماذا يحدث عند استدعاء `setState`، ولماذا لا تتغير القيمة فورًا." },
  },
  {
    id: "react-effects",
    track: "react",
    title: { ar: "useEffect والتنظيف" },
    summary: { ar: "متى يعمل الـ effect، ومتى يعمل الـ cleanup، وبأي قيم." },
  },
];
