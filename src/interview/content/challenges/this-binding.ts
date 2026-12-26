import type { Challenge } from "../types";

export const thisBindingChallenges: Challenge[] = [
  {
    id: "js-event-emitter",
    topic: "this-binding",
    level: "mid",
    title: { ar: "الكلاس `EventEmitter`", en: "An `EventEmitter` class" },
    prompt: {
      ar: "اكتب class اسمها `EventEmitter` فيها أربع methods:\n\n`on(event, listener)` تسجل listener وترجع دالة تزيله عند استدعائها. و`off(event, listener)` تزيل هذا الـ listener فقط. و`once(event, listener)` تسجل listener يعمل مرة واحدة ثم يُزال، ويمكن لـ `off` أن تزيله قبل أن يعمل. و`emit(event, ...args)` تستدعي كل listeners الحدث بترتيب تسجيلها مع المعاملات، وترجع `true` إذا كان للحدث listeners و`false` إذا لم يكن.\n\nإزالة listener أثناء `emit` يجب ألا تجعل listener آخر يُتخطى. وكل نسخة من الـ class مستقلة عن الأخرى.",
      en: "Write a class called `EventEmitter` with four methods:\n\n`on(event, listener)` registers a listener and returns a function that removes it when called. `off(event, listener)` removes that listener only. `once(event, listener)` registers a listener that runs once and is then removed, and `off` can remove it before it runs. `emit(event, ...args)` calls every listener of the event in the order they were registered, with the arguments, and returns `true` if the event had listeners and `false` if not.\n\nRemoving a listener during `emit` must not make another listener get skipped. And every instance is independent of the others.",
    },
    hint: {
      ar: "احفظ الـ listeners داخل النسخة، مثلًا في `Map` من اسم الحدث إلى مصفوفة، كحقل في الـ class وليس خارجها. في `emit` مر على نسخة من المصفوفة `[...list]`، حتى لا تتغير المصفوفة التي تمر عليها إذا أُزيل listener أثناء التنفيذ. و`once` يمكن بناؤها من `on`: سجّل دالة تزيل نفسها ثم تستدعي الـ listener. لكن `off` تستلم الـ `listener` الأصلي وليس هذه الدالة، فاحفظ الأصلي عليها، مثلًا `wrapper.original = listener`، واجعل `off` تبحث عنه أيضًا.",
      en: "Keep the listeners inside the instance, for example in a `Map` from event name to an array, as a class field, not outside the class. In `emit`, loop over a copy, `[...list]`, so the array you are looping over does not change if a listener is removed meanwhile. `once` can be built on `on`: register a function that removes itself and then calls the listener. But `off` receives the original `listener`, not that function, so keep the original on it, for example `wrapper.original = listener`, and let `off` look for that too.",
    },
    functionName: "EventEmitter",
    starter: `class EventEmitter {
  // Write your solution here
}`,
    solution: `class EventEmitter {
  #listeners = new Map();

  on(event, listener) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, []);
    this.#listeners.get(event).push(listener);
    return () => this.off(event, listener);
  }

  off(event, listener) {
    const list = this.#listeners.get(event);
    if (!list) return;
    let index = list.indexOf(listener);
    if (index === -1) index = list.findIndex((item) => item.original === listener);
    if (index !== -1) list.splice(index, 1);
  }

  once(event, listener) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      listener(...args);
    };
    wrapper.original = listener;
    return this.on(event, wrapper);
  }

  emit(event, ...args) {
    const list = this.#listeners.get(event);
    if (!list || list.length === 0) return false;
    for (const listener of [...list]) listener(...args);
    return true;
  }
}`,
    tests: [
      {
        name: { ar: "تستدعي الـ listener مع المعاملات", en: "Calls the listener with the arguments" },
        code: `const events = new EventEmitter();
const got = [];
events.on("add", (a, b) => got.push(a + b));
const result = events.emit("add", 2, 3);
return [result, got];`,
        expected: [true, [5]],
      },
      {
        name: { ar: "بترتيب التسجيل", en: "In the order they were registered" },
        code: `const events = new EventEmitter();
const log = [];
events.on("x", () => log.push(1));
events.on("x", () => log.push(2));
events.emit("x");
return log;`,
        expected: [1, 2],
      },
      {
        name: { ar: "حدث بدون listeners يرجع `false`", en: "An event with no listeners returns `false`" },
        code: `const events = new EventEmitter();
const log = [];
events.on("a", () => log.push("a"));
return [events.emit("b"), log.length];`,
        expected: [false, 0],
      },
      {
        name: { ar: "`off` تزيل هذا الـ listener فقط", en: "`off` removes only that listener" },
        code: `const events = new EventEmitter();
const log = [];
const first = () => log.push(1);
events.on("x", first);
events.on("x", () => log.push(2));
events.off("x", first);
events.emit("x");
return log;`,
        expected: [2],
      },
      {
        name: { ar: "الدالة التي ترجعها `on` تزيل الـ listener", en: "The function returned by `on` removes the listener" },
        code: `const events = new EventEmitter();
const log = [];
const stop = events.on("x", () => log.push(1));
stop();
return [events.emit("x"), log.length];`,
        expected: [false, 0],
      },
      {
        name: { ar: "`once` تعمل مرة واحدة فقط", en: "`once` runs only one time" },
        code: `const events = new EventEmitter();
const log = [];
events.once("x", (value) => log.push(value));
events.emit("x", 1);
events.emit("x", 2);
return log;`,
        expected: [1],
      },
      {
        name: { ar: "`off` تزيل listener سُجّل بـ `once`", en: "`off` removes a listener registered with `once`" },
        code: `const events = new EventEmitter();
const log = [];
const first = () => log.push(1);
events.once("x", first);
events.once("x", () => log.push(2));
events.off("x", first);
events.emit("x");
return log;`,
        expected: [2],
      },
      {
        name: { ar: "الإزالة أثناء `emit` لا تتخطى listener آخر", en: "Removing during `emit` does not skip another listener" },
        code: `const events = new EventEmitter();
const log = [];
events.on("x", function first() {
  log.push(1);
  events.off("x", first);
});
events.on("x", () => log.push(2));
events.emit("x");
events.emit("x");
return log;`,
        expected: [1, 2, 2],
      },
      {
        name: { ar: "كل نسخة مستقلة", en: "Every instance is independent" },
        code: `const a = new EventEmitter();
const b = new EventEmitter();
a.on("x", () => {});
return [a.emit("x"), b.emit("x")];`,
        expected: [true, false],
      },
    ],
  },
  {
    id: "js-bind",
    topic: "this-binding",
    level: "mid",
    title: { ar: "الدالة `bind`", en: "The `bind` function" },
    prompt: {
      ar: "اكتب الدالة `bind(fn, thisArg, ...preset)` بدون استخدام `bind` الموجودة في اللغة. ترجع دالة جديدة: عند استدعائها تشغّل `fn` بحيث يكون `this` هو `thisArg`، والمعاملات هي `preset` أولًا ثم معاملات الاستدعاء، وترجع نتيجة `fn`.\n\nالدالة الجديدة يمكن استدعاؤها أي عدد من المرات، و`this` فيها ثابت: لا يغيّره `call` ولا استدعاؤها كـ method.",
      en: "Write `bind(fn, thisArg, ...preset)` without using the language's own `bind`. It returns a new function: when called, it runs `fn` with `this` set to `thisArg` and the arguments `preset` first, then the call's own arguments, and returns `fn`'s result.\n\nThe new function can be called any number of times, and its `this` is fixed: neither `call` nor calling it as a method changes it.",
    },
    hint: {
      ar: "الدالة المرجعة تجمع المعاملات في مصفوفة جديدة في كل استدعاء: `[...preset, ...args]`. لا تضف إلى `preset` نفسها، وإلا تتراكم المعاملات بين الاستدعاءات. ثم استخدم `fn.apply(thisArg, allArgs)` أو `fn.call(thisArg, ...allArgs)` لتحديد `this`.",
      en: "The returned function builds a new array of arguments on every call: `[...preset, ...args]`. Do not push onto `preset` itself, or arguments pile up between calls. Then use `fn.apply(thisArg, allArgs)` or `fn.call(thisArg, ...allArgs)` to set `this`.",
    },
    functionName: "bind",
    starter: `function bind(fn, thisArg, ...preset) {
  // Write your solution here
}`,
    solution: `function bind(fn, thisArg, ...preset) {
  return function (...args) {
    return fn.apply(thisArg, [...preset, ...args]);
  };
}`,
    tests: [
      {
        name: { ar: "تحدد `this`", en: "Sets `this`" },
        code: `function greet() {
  return "Hi " + this.name;
}
return bind(greet, { name: "Sara" })();`,
        expected: "Hi Sara",
      },
      {
        name: { ar: "المعاملات المحفوظة أولًا", en: "Preset arguments come first" },
        code: `function list(...items) {
  return items;
}
return bind(list, null, 1, 2)(3, 4);`,
        expected: [1, 2, 3, 4],
      },
      {
        name: { ar: "ترجع نتيجة `fn`", en: "Returns `fn`'s result" },
        code: `const times = bind((a, b) => a * b, null, 3);
return times(4);`,
        expected: 12,
      },
      {
        name: { ar: "تعمل عدة مرات بمعاملات جديدة", en: "Works many times with new arguments" },
        code: `const add = bind((a, b) => a + b, null, 10);
return [add(1), add(2), add(3)];`,
        expected: [11, 12, 13],
      },
      {
        name: { ar: "`this` لا يتغير بعد ذلك", en: "`this` cannot be changed later" },
        code: `const getName = bind(function () {
  return this.name;
}, { name: "Sara" });
const other = { name: "Omar", getName };
return [getName.call({ name: "Lina" }), other.getName()];`,
        expected: ["Sara", "Sara"],
      },
      {
        name: { ar: "لا تستخدم `fn.bind`", en: "Does not use `fn.bind`" },
        code: `function read() {
  return this.value;
}
read.bind = () => () => "the built-in bind was used";
return bind(read, { value: 42 })();`,
        expected: 42,
      },
      {
        name: { ar: "`this` يمكن أن يكون `null` أو رقمًا في strict mode", en: "`this` can be `null` or a number in strict mode" },
        code: `function self() {
  "use strict";
  return this;
}
return [bind(self, null)(), bind(self, 5)()];`,
        expected: [null, 5],
      },
    ],
  },
];
