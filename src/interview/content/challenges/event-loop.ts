import type { Challenge } from "../types";

export const eventLoopChallenges: Challenge[] = [
  {
    id: "js-throttle",
    topic: "event-loop",
    level: "mid",
    title: { ar: "الدالة `throttle`", en: "The `throttle` function" },
    prompt: {
      ar: "اكتب الدالة `throttle(fn, wait)`. ترجع دالة جديدة: أول استدعاء يشغّل `fn` فورًا بنفس `this` والمعاملات. أي استدعاء خلال الـ `wait` milliseconds التالية يُتجاهل تمامًا، ولا يُشغَّل لاحقًا. وبعد مرور `wait` بالضبط يمكن أن تعمل مرة أخرى.\n\nالفرق عن `debounce`: الـ `debounce` تنتظر حتى يتوقف المستخدم، أما الـ `throttle` فتعمل مرة كل فترة مهما استمرت الاستدعاءات. مثال: تتبع الـ scroll أو حجم النافذة.\n\nمتروك عمدًا: الـ trailing call، أي تشغيل آخر استدعاء تم تجاهله عندما ينتهي الانتظار. قد تُسأل عنه في المقابلة.",
      en: "Write `throttle(fn, wait)`. It returns a new function: the first call runs `fn` at once, with the same `this` and arguments. Any call during the next `wait` milliseconds is ignored completely and never runs later. Once exactly `wait` has passed, it can run again.\n\nThe difference from `debounce`: `debounce` waits until the user stops, while `throttle` runs once per period however long the calls keep coming. Example: tracking scroll or window size.\n\nLeft out on purpose: the trailing call, which means running the last ignored call when the wait ends. An interviewer may ask about it.",
    },
    hint: {
      ar: "تحتاج متغيرًا واحدًا خارج الدالة المرجعة يقول هل نحن في فترة انتظار. إذا لم نكن: شغّل `fn` وابدأ الفترة بـ `setTimeout` تنهيها بعد `wait`. وإذا كنا فيها: لا تفعل شيئًا. لا تبدأ المؤقت من جديد مع كل استدعاء، فهذا يحولها إلى `debounce`. واستخدم `function` عادية لتستلم `this`.",
      en: "You need one variable outside the returned function that says whether we are in a waiting period. If not: run `fn` and start the period with a `setTimeout` that ends it after `wait`. If we are: do nothing. Do not restart the timer on every call, which turns it into `debounce`. And use a regular `function` so it receives `this`.",
    },
    functionName: "throttle",
    starter: `function throttle(fn, wait) {
  // Write your solution here
}`,
    solution: `function throttle(fn, wait) {
  let waiting = false;

  return function (...args) {
    if (waiting) return;
    waiting = true;
    setTimeout(() => {
      waiting = false;
    }, wait);
    fn.apply(this, args);
  };
}`,
    tests: [
      {
        name: { ar: "أول استدعاء يعمل فورًا", en: "The first call runs at once" },
        code: `clock.install();
const seen = [];
const track = throttle((n) => seen.push(n), 100);
track(1);
return seen;`,
        expected: [1],
      },
      {
        name: { ar: "الاستدعاءات خلال الانتظار تُتجاهل ولا تعمل لاحقًا", en: "Calls during the wait are ignored and never run later" },
        code: `clock.install();
const seen = [];
const track = throttle((n) => seen.push(n), 100);
track(1);
clock.tick(50);
track(2);
clock.tick(49);
track(3);
clock.tick(200);
return seen;`,
        expected: [1],
      },
      {
        name: { ar: "بعد `wait` بالضبط تعمل مرة أخرى", en: "Exactly `wait` later it runs again" },
        code: `clock.install();
const seen = [];
const track = throttle((n) => seen.push(n), 100);
track(1);
clock.tick(100);
track(2);
return seen;`,
        expected: [1, 2],
      },
      {
        name: { ar: "مع استدعاء كل 30ms تعمل عند 0 و120 و240", en: "With a call every 30ms it runs at 0, 120 and 240" },
        code: `clock.install();
const start = Date.now();
const times = [];
const track = throttle(() => times.push(Date.now() - start), 100);
for (let t = 0; t <= 270; t += 30) {
  track();
  clock.tick(30);
}
return times;`,
        expected: [0, 120, 240],
      },
      {
        name: { ar: "تحافظ على `this` والمعاملات", en: "Keeps `this` and the arguments" },
        code: `clock.install();
const seen = [];
const panel = {
  name: "sidebar",
  onScroll: throttle(function (y) {
    seen.push((this && this.name) + ":" + y);
  }, 100),
};
panel.onScroll(40);
return seen;`,
        expected: ["sidebar:40"],
      },
      {
        name: { ar: "كل دالة لها فترة انتظار مستقلة", en: "Each throttled function has its own wait" },
        code: `clock.install();
const seen = [];
const a = throttle(() => seen.push("a"), 100);
const b = throttle(() => seen.push("b"), 100);
a();
b();
a();
return seen;`,
        expected: ["a", "b"],
      },
    ],
  },
];
