import type { Challenge } from "../types";

// A storage object with the same methods as localStorage, so tests never touch the real one.
const STORAGE = `function makeStorage(maxLength = Infinity) {
  const data = new Map();
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      const text = String(value);
      if (text.length > maxLength) throw new Error("QuotaExceededError");
      data.set(key, text);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}
`;

export const domEventsChallenges: Challenge[] = [
  {
    id: "js-json-storage",
    topic: "dom-events",
    level: "junior",
    title: { ar: "الدالة `jsonStorage`", en: "The `jsonStorage` function" },
    prompt: {
      ar: "الـ `localStorage` يحفظ نصوصًا فقط. اكتب الدالة `jsonStorage(storage)`، وتستلم كائنًا له نفس methods الـ `localStorage`: `getItem` و`setItem` و`removeItem`. ترجع كائنًا فيه:\n\n`get(key, fallback)`: ترجع القيمة المحفوظة بعد تحويلها من JSON. إذا لم يكن المفتاح موجودًا، أو كان النص المحفوظ ليس JSON صالحًا، ترجع `fallback`. والقيم مثل `0` و`false` و`\"\"` و`null` ترجع كما هي.\n\n`set(key, value)`: تحفظ القيمة كـ JSON وترجع `true`. إذا رمى `setItem` خطأ، مثلًا لأن المساحة امتلأت، ترجع `false` بدون أن ترمي الخطأ.\n\n`remove(key)`: تحذف المفتاح.\n\nاستخدم الكائن `storage` الذي تستلمه فقط، وليس `localStorage` مباشرة.",
      en: "`localStorage` only stores strings. Write `jsonStorage(storage)`. It receives an object with the same methods as `localStorage`: `getItem`, `setItem` and `removeItem`. It returns an object with:\n\n`get(key, fallback)`: returns the stored value, parsed from JSON. If the key is missing, or the stored text is not valid JSON, it returns `fallback`. Values like `0`, `false`, `\"\"` and `null` come back as they are.\n\n`set(key, value)`: stores the value as JSON and returns `true`. If `setItem` throws, for example because storage is full, it returns `false` without throwing.\n\n`remove(key)`: deletes the key.\n\nUse only the `storage` object you receive, not `localStorage` directly.",
    },
    hint: {
      ar: "`getItem` ترجع `null` عندما يكون المفتاح غير موجود، وهذا مختلف عن النص `\"null\"` المحفوظ. افحص `raw === null` أولًا، ثم ضع `JSON.parse` داخل `try/catch`. لا تكتب `return parsed || fallback`، لأنها تستبدل `0` و`false` و`\"\"`. وفي `set` ضع `setItem` داخل `try/catch`.",
      en: "`getItem` returns `null` when the key is missing, which is different from a stored text `\"null\"`. Check `raw === null` first, then put `JSON.parse` inside `try/catch`. Do not write `return parsed || fallback`, because it replaces `0`, `false` and `\"\"`. And in `set`, put `setItem` inside `try/catch`.",
    },
    functionName: "jsonStorage",
    starter: `function jsonStorage(storage) {
  // Write your solution here
}`,
    solution: `function jsonStorage(storage) {
  return {
    get(key, fallback) {
      const raw = storage.getItem(key);
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        storage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      storage.removeItem(key);
    },
  };
}`,
    tests: [
      {
        name: { ar: "تحفظ كائنًا وترجعه", en: "Stores an object and gives it back" },
        code: `${STORAGE}const storage = makeStorage();
const prefs = jsonStorage(storage);
prefs.set("user", { name: "Sara", tags: ["admin"] });
return [typeof storage.data.get("user"), prefs.get("user")];`,
        expected: ["string", { name: "Sara", tags: ["admin"] }],
      },
      {
        name: { ar: "المفتاح غير الموجود يرجع `fallback`", en: "A missing key returns `fallback`" },
        code: `${STORAGE}const prefs = jsonStorage(makeStorage());
return [prefs.get("theme", "light"), prefs.get("theme") === undefined];`,
        expected: ["light", true],
      },
      {
        name: { ar: "القيم `0` و`false` و`\"\"` ترجع كما هي", en: "`0`, `false` and `\"\"` come back as they are" },
        code: `${STORAGE}const prefs = jsonStorage(makeStorage());
prefs.set("count", 0);
prefs.set("muted", false);
prefs.set("note", "");
return [prefs.get("count", 5), prefs.get("muted", true), prefs.get("note", "x")];`,
        expected: [0, false, ""],
      },
      {
        name: { ar: "الـ `null` المحفوظة ترجع `null`", en: "A stored `null` comes back as `null`" },
        code: `${STORAGE}const prefs = jsonStorage(makeStorage());
prefs.set("draft", null);
return prefs.get("draft", "empty");`,
        expected: null,
      },
      {
        name: { ar: "النص غير الصالح يرجع `fallback` بدون خطأ", en: "Invalid text returns `fallback` without an error" },
        code: `${STORAGE}const storage = makeStorage();
storage.setItem("cart", "{broken");
return jsonStorage(storage).get("cart", []);`,
        expected: [],
      },
      {
        name: { ar: "`set` ترجع `false` عندما تمتلئ المساحة", en: "`set` returns `false` when storage is full" },
        code: `${STORAGE}const prefs = jsonStorage(makeStorage(10));
const small = prefs.set("a", 1);
const big = prefs.set("b", "a very long text");
return [small, big, prefs.get("b", "none")];`,
        expected: [true, false, "none"],
      },
      {
        name: { ar: "`remove` تحذف المفتاح", en: "`remove` deletes the key" },
        code: `${STORAGE}const storage = makeStorage();
const prefs = jsonStorage(storage);
prefs.set("token", "abc");
prefs.remove("token");
return [prefs.get("token", "gone"), storage.data.size];`,
        expected: ["gone", 0],
      },
      {
        name: { ar: "كل storage مستقل", en: "Each storage is separate" },
        code: `${STORAGE}const one = jsonStorage(makeStorage());
const two = jsonStorage(makeStorage());
one.set("lang", "ar");
return [one.get("lang"), two.get("lang", "none")];`,
        expected: ["ar", "none"],
      },
    ],
  },
];
