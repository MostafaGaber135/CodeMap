import type { Question } from "../types";

// Station: DOM, events and storage. Written for CodeMap; every `output` is checked by running the
// code in a browser DOM (jsdom).

export const domEvents: Question[] = [
  {
    id: "js-event-bubbling",
    topic: "dom-events",
    level: "mid",
    prompt: {
      ar: "ضغطنا على الزر. بأي ترتيب تعمل الـ listeners؟ ما الفرق بين مرحلة الـ capture ومرحلة الـ bubble؟",
      en: "We click the button. In what order do the listeners run? What is the difference between the capture phase and the bubble phase?",
    },
    code: {
      language: "js",
      source: `document.body.innerHTML = '<div id="card"><button id="buy">Buy</button></div>';
const card = document.getElementById("card");
const button = document.getElementById("buy");

card.addEventListener("click", () => console.log("card: bubble"));
card.addEventListener("click", () => console.log("card: capture"), { capture: true });
button.addEventListener("click", () => console.log("button"));
document.body.addEventListener("click", () => console.log("body: bubble"));

button.click();`,
    },
    output: "card: capture\nbutton\ncard: bubble\nbody: bubble",
    answer: {
      short: {
        ar: "الحدث يمر بثلاث مراحل. أولًا الـ capture: ينزل من `window` إلى العنصر، فيعمل listener الـ card المسجل بـ `capture: true`. ثم يصل إلى العنصر نفسه، الزر. ثم الـ bubble: يصعد من الزر إلى الأعلى، فيعمل listener الـ card العادي ثم الـ body. الـ listeners العادية تعمل في مرحلة الـ bubble.",
        en: "An event goes through three phases. First, capture: it travels down from `window` to the element, so the card listener registered with `capture: true` runs. Then it reaches the element itself, the button. Then bubble: it travels back up from the button, so the card's normal listener runs, then the body's. Normal listeners run in the bubble phase.",
      },
      deep: {
        ar: "الـ bubbling هو ما يجعل event delegation ممكنًا: listener واحد على الأب يسمع أحداث كل الأبناء.\n\nالـ capture قليل الاستخدام، لكنه مفيد عندما تريد أن تسمع الحدث قبل أن يصل إلى العنصر، مثل إغلاق قائمة عند أي ضغطة في الصفحة حتى لو أوقف عنصر داخلي انتشار الحدث.\n\nليست كل الأحداث تصعد. مثلًا `focus` و`blur` لا تصعد، ولها بدائل تصعد هي `focusin` و`focusout`.",
        en: "Bubbling is what makes event delegation possible: one listener on a parent hears events from all its children.\n\nCapture is used less, but it helps when you want to hear the event before it reaches the element, like closing a menu on any click in the page even if an inner element stops the event.\n\nNot every event bubbles. For example, `focus` and `blur` do not; their bubbling versions are `focusin` and `focusout`.",
      },
      mistake: {
        ar: "الظن أن الحدث يبدأ من العنصر ويصعد فقط، ونسيان مرحلة الـ capture. والخطأ الآخر: إزالة listener مسجل بـ `capture: true` بدون تمرير نفس الخيار إلى `removeEventListener`، فلا يُزال.",
        en: "Thinking the event starts at the element and only goes up, forgetting the capture phase. The other mistake: removing a listener registered with `capture: true` without passing the same option to `removeEventListener`, so it is not removed.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling",
      "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener",
    ],
  },
  {
    id: "js-event-delegation",
    topic: "dom-events",
    level: "junior",
    prompt: {
      ar: "ما هو event delegation؟ ماذا يطبع هذا الكود، ولماذا يعمل الزر الذي أُضيف بعد تسجيل الـ listener؟",
      en: "What is event delegation? What does this code print, and why does the button added after the listener still work?",
    },
    code: {
      language: "js",
      source: `document.body.innerHTML = '<ul id="list"><li><button data-id="1">Delete</button></li></ul>';
const list = document.getElementById("list");

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;
  console.log("delete", button.dataset.id, "| listener on", event.currentTarget.id);
});

list.insertAdjacentHTML("beforeend", '<li><button data-id="2"><span>Delete</span></button></li>');

list.querySelector('[data-id="1"]').click();
list.querySelector("span").click();
list.click();`,
    },
    output: "delete 1 | listener on list\ndelete 2 | listener on list",
    answer: {
      short: {
        ar: "بدل وضع listener على كل زر، نضع listener واحدًا على الأب، ونعرف العنصر الذي ضُغط عليه من `event.target`. الضغطة تصعد من الزر إلى `list` بالـ bubbling، لذلك يعمل حتى مع العناصر التي أُضيفت لاحقًا. و`closest` تحل مشكلة الضغط على عنصر داخل الزر، مثل الـ `span`. والضغط على القائمة نفسها لا يطبع شيئًا لأنه لا يوجد زر.",
        en: "Instead of a listener on every button, we put one listener on the parent and find the clicked element from `event.target`. The click bubbles up from the button to `list`, so it works even for elements added later. `closest` handles clicks on something inside the button, like the `span`. Clicking the list itself prints nothing, because there is no button.",
      },
      deep: {
        ar: "`event.target` هو أعمق عنصر وقعت عليه الضغطة، وقد يكون `span` داخل الزر. أما `event.currentTarget` فهو العنصر الذي عليه الـ listener، وهنا دائمًا `list`.\n\n`closest(selector)` يبدأ من العنصر نفسه ثم يصعد إلى الآباء حتى يجد عنصرًا يطابق الـ selector، أو يرجع `null`.\n\nالفوائد: listener واحد بدل مئات، فاستهلاك الذاكرة أقل، ولا نحتاج إضافة listener كلما أضفنا عنصرًا أو إزالته كلما حذفناه.",
        en: "`event.target` is the deepest element that was clicked, which may be a `span` inside the button. `event.currentTarget` is the element the listener is on, here always `list`.\n\n`closest(selector)` starts at the element itself and walks up through its parents until it finds one that matches the selector, or returns `null`.\n\nThe benefits: one listener instead of hundreds, so less memory, and no need to add a listener whenever you add an item or remove it when you delete one.",
      },
      mistake: {
        ar: "كتابة `if (event.target.tagName === \"BUTTON\")` بدل `closest`. إذا كان داخل الزر أيقونة أو `span`، يصبح `event.target` هو الأيقونة، فيفشل الشرط ولا يحدث شيء عند الضغط عليها.",
        en: "Writing `if (event.target.tagName === \"BUTTON\")` instead of `closest`. If the button contains an icon or a `span`, `event.target` is the icon, the check fails, and clicking it does nothing.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/API/Element/closest",
      "https://developer.mozilla.org/en-US/docs/Web/API/Event/currentTarget",
      "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling",
    ],
  },
  {
    id: "js-prevent-vs-stop",
    topic: "dom-events",
    level: "junior",
    prompt: {
      ar: "ما الفرق بين `preventDefault` و`stopPropagation`؟ ماذا يطبع هذا الكود؟",
      en: "What is the difference between `preventDefault` and `stopPropagation`? What does this code print?",
    },
    code: {
      language: "js",
      source: `document.body.innerHTML =
  '<form id="form"><input type="checkbox" id="agree"><a id="link" href="#top">Top</a></form>';
const form = document.getElementById("form");
const agree = document.getElementById("agree");
const link = document.getElementById("link");

form.addEventListener("click", () => console.log("form heard a click"));

agree.addEventListener("click", (event) => event.preventDefault());
link.addEventListener("click", (event) => event.stopPropagation());

agree.click();
console.log("checked:", agree.checked);
link.click();`,
    },
    output: "form heard a click\nchecked: false",
    answer: {
      short: {
        ar: "`preventDefault` يلغي السلوك الافتراضي للمتصفح، مثل تحديد الـ checkbox أو فتح الرابط أو إرسال الـ form، لكن الحدث يستمر في الصعود، لذلك سمع الـ form الضغطة على الـ checkbox. أما `stopPropagation` فيوقف صعود الحدث إلى الآباء، لكنه لا يلغي السلوك الافتراضي. لذلك لم يسمع الـ form الضغطة على الرابط، والرابط يعمل كالمعتاد.",
        en: "`preventDefault` cancels the browser's default action, like ticking the checkbox, following the link or submitting the form, but the event keeps bubbling, which is why the form heard the checkbox click. `stopPropagation` stops the event from going up to the parents, but it does not cancel the default action. So the form did not hear the link click, and the link still works as usual.",
      },
      deep: {
        ar: "الاستخدام الأشهر لـ `preventDefault` هو في `submit` الخاص بالـ form، حتى نرسل البيانات بـ JavaScript بدل إعادة تحميل الصفحة.\n\n`stopPropagation` يستحق الحذر: أي كود آخر يعتمد على صعود الحدث، مثل event delegation أو إغلاق قائمة عند الضغط خارجها، سيتوقف عن العمل بدون رسالة خطأ.\n\nوهناك `stopImmediatePropagation`، يوقف أيضًا باقي الـ listeners المسجلة على نفس العنصر.",
        en: "The best-known use of `preventDefault` is in a form's `submit` handler, so we send the data with JavaScript instead of reloading the page.\n\n`stopPropagation` deserves care: any other code that relies on bubbling, like event delegation or closing a menu on outside clicks, silently stops working.\n\nThere is also `stopImmediatePropagation`, which also stops the other listeners on the same element.",
      },
      mistake: {
        ar: "استخدام `stopPropagation` لمنع إرسال الـ form أو فتح الرابط. الحدث لن يصعد، لكن الإرسال أو الانتقال سيحدث كالمعتاد. المطلوب هنا `preventDefault`.",
        en: "Using `stopPropagation` to stop a form from submitting or a link from opening. The event will not bubble, but the submit or navigation still happens. What you need here is `preventDefault`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault",
      "https://developer.mozilla.org/en-US/docs/Web/API/Event/stopPropagation",
    ],
  },
  {
    id: "js-localstorage-strings",
    topic: "dom-events",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ماذا يحفظ `localStorage` فعلًا، وكيف نحفظ فيه كائنًا؟",
      en: "What does this code print? What does `localStorage` really store, and how do you save an object in it?",
    },
    code: {
      language: "js",
      source: `localStorage.setItem("count", 5);
localStorage.setItem("user", { name: "Sara" });
localStorage.setItem("settings", JSON.stringify({ dark: true }));

console.log(typeof localStorage.getItem("count"));
console.log(localStorage.getItem("count") + 1);
console.log(localStorage.getItem("user"));
console.log(JSON.parse(localStorage.getItem("settings")).dark);
console.log(localStorage.getItem("missing"));`,
    },
    output: "string\n51\n[object Object]\ntrue\nnull",
    answer: {
      short: {
        ar: "`localStorage` يحفظ نصوصًا فقط. أي قيمة نمررها تتحول إلى نص: الرقم `5` يصبح `\"5\"`، فيعطي الجمع `\"51\"`. والكائن يصبح `\"[object Object]\"` وتضيع البيانات. لذلك نحفظ الكائنات بـ `JSON.stringify` ونقرؤها بـ `JSON.parse`. والمفتاح غير الموجود يرجع `null`.",
        en: "`localStorage` stores strings only. Any value you pass becomes a string: the number `5` becomes `\"5\"`, so adding gives `\"51\"`. An object becomes `\"[object Object]\"` and the data is lost. So we save objects with `JSON.stringify` and read them with `JSON.parse`. A missing key returns `null`.",
      },
      deep: {
        ar: "`localStorage` يبقى بعد إغلاق المتصفح، ويخص كل origin (البروتوكول والدومين والمنفذ). أما `sessionStorage` فيُمسح عند إغلاق التبويب. كلاهما متزامن، أي يوقف الـ thread أثناء القراءة والكتابة، ومساحته محدودة، بضعة ميجابايت تقريبًا.\n\nالقراءة يجب أن تكون دفاعية: `JSON.parse` يرمي خطأ إذا كانت البيانات تالفة، و`setItem` يرمي خطأ إذا امتلأت المساحة أو منعها المتصفح. ضعهما داخل `try/catch` مع قيمة بديلة.\n\nأي JavaScript في الصفحة يمكنه قراءة `localStorage`، فلا تضع فيه tokens حساسة.",
        en: "`localStorage` survives closing the browser and belongs to one origin (protocol, domain and port). `sessionStorage` is cleared when the tab closes. Both are synchronous, so they block the thread while reading and writing, and their space is limited, roughly a few megabytes.\n\nReading should be defensive: `JSON.parse` throws on damaged data, and `setItem` throws when the space is full or the browser blocks it. Wrap them in `try/catch` with a fallback value.\n\nAny JavaScript on the page can read `localStorage`, so do not put sensitive tokens in it.",
      },
      mistake: {
        ar: "حفظ `true` ثم كتابة `if (localStorage.getItem(\"dark\"))`. القيمة المحفوظة هي النص `\"true\"`، وحتى `\"false\"` نص غير فارغ، فيكون الشرط صحيحًا دائمًا.",
        en: "Saving `true` and then writing `if (localStorage.getItem(\"dark\"))`. The stored value is the string `\"true\"`, and even `\"false\"` is a non-empty string, so the condition is always true.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage",
      "https://developer.mozilla.org/en-US/docs/Web/API/Storage/setItem",
    ],
  },
  {
    id: "js-remove-listener",
    topic: "dom-events",
    level: "mid",
    prompt: {
      ar: "في هذا الكود خطأ في إزالة الـ listener. ماذا يطبع؟ ولماذا لا يزيل أول `removeEventListener` أي شيء؟",
      en: "This code removes a listener incorrectly. What does it print? And why does the first `removeEventListener` remove nothing?",
    },
    code: {
      language: "js",
      source: `document.body.innerHTML = '<button id="save">Save</button>';
const button = document.getElementById("save");
let clicks = 0;

button.addEventListener("click", () => clicks++);
button.removeEventListener("click", () => clicks++);
button.click();
console.log("after wrong remove:", clicks);

function onClick() {
  clicks++;
}
button.addEventListener("click", onClick);
button.addEventListener("click", onClick);
button.click();
console.log("same function added twice:", clicks);

button.removeEventListener("click", onClick);
button.click();
console.log("after real remove:", clicks);

const controller = new AbortController();
button.addEventListener("click", () => clicks++, { signal: controller.signal });
controller.abort();
button.click();
console.log("after abort:", clicks);`,
    },
    output: "after wrong remove: 1\nsame function added twice: 3\nafter real remove: 4\nafter abort: 5",
    answer: {
      short: {
        ar: "`removeEventListener` يحتاج نفس الدالة، أي نفس المرجع، التي سجلناها. الـ arrow function في أول `removeEventListener` دالة جديدة لها نفس الكود فقط، فتبقى الدالة المسجلة كما هي. لذلك نحفظ الدالة في متغير مثل `onClick` ونستخدمه في الإضافة والإزالة. وتسجيل نفس الدالة مرتين لا يكررها. والطريقة الحديثة: `AbortController` يزيل كل الـ listeners المرتبطة بـ `signal` دفعة واحدة.",
        en: "`removeEventListener` needs the same function, the same reference, that was registered. The arrow function in the first `removeEventListener` is a new function that only has the same code, so the registered one stays. That is why we keep the function in a variable like `onClick` and use it for both adding and removing. Registering the same function twice does not add it twice. The modern way: an `AbortController` removes every listener tied to its `signal` in one go.",
      },
      deep: {
        ar: "المتصفح يميز الـ listener بثلاثة أشياء: نوع الحدث، والدالة، وخيار الـ `capture`. لذلك إضافة `onClick` مرة ثانية بنفس الخيارات لا تفعل شيئًا، وإزالتها تحتاج نفس قيمة `capture`.\n\n`{ signal }` مفيد جدًا عند تسجيل عدة listeners معًا، مثلًا داخل component يُزال لاحقًا. استدعاء `controller.abort()` واحد يزيلها كلها.\n\nوهناك خيار `{ once: true }` لـ listener يعمل مرة واحدة ثم يُزال تلقائيًا.",
        en: "The browser identifies a listener by three things: the event type, the function, and the `capture` option. So adding `onClick` again with the same options does nothing, and removing it needs the same `capture` value.\n\n`{ signal }` is very handy when you register several listeners together, say inside a component that is removed later. One call to `controller.abort()` removes them all.\n\nThere is also `{ once: true }`, for a listener that runs once and then removes itself.",
      },
      mistake: {
        ar: "إضافة listeners على `window` أو `document` داخل component بدون إزالتها عند إزالة الـ component. تتراكم الـ listeners مع كل مرة يظهر فيها، فتعمل الدالة عدة مرات وتبقى الذاكرة محجوزة.",
        en: "Adding listeners to `window` or `document` inside a component without removing them when the component goes away. They pile up every time it appears, so the handler runs several times and memory is never freed.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener",
      "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener",
    ],
  },
];
