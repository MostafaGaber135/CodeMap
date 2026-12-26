import type { Question } from "../types";

// Station: this, prototypes and classes. Written for CodeMap; every `output` is checked by running the code.

export const thisBinding: Question[] = [
  {
    id: "js-this-call-site",
    topic: "this-binding",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ومن يحدد قيمة `this` في كل سطر؟",
      en: "What does this code print? And what decides the value of `this` on each line?",
    },
    code: {
      language: "js",
      source: `"use strict";

const user = {
  name: "Sara",
  greet() {
    return "Hi " + this.name;
  },
};

const greet = user.greet;
const bound = user.greet.bind({ name: "Omar" });

console.log(user.greet());
console.log(bound());
console.log(greet.call({ name: "Lina" }));

try {
  greet();
} catch (error) {
  console.log(error.constructor.name);
}`,
    },
    output: "Hi Sara\nHi Omar\nHi Lina\nTypeError",
    answer: {
      short: {
        ar: "قيمة `this` تتحدد عند استدعاء الدالة، وليس عند كتابتها. `user.greet()` تجعل `this` هو `user`. عندما ننسخ الدالة إلى متغير ونستدعيها وحدها يكون `this` هو `undefined` في strict mode، فيحدث `TypeError`. و`bind` و`call` يحددان `this` بأنفسنا.",
        en: "The value of `this` is decided when the function is called, not when it is written. `user.greet()` makes `this` the `user` object. When we copy the method into a variable and call it on its own, `this` is `undefined` in strict mode, so we get a `TypeError`. `bind` and `call` let us choose `this` ourselves.",
      },
      deep: {
        ar: "قاعدة سريعة: انظر إلى ما قبل النقطة وقت الاستدعاء. `user.greet()` ← `this` هو `user`. `greet()` بدون شيء قبلها ← `this` هو `undefined` في strict mode، وفي الوضع العادي يصبح الكائن العام.\n\n`call` يستدعي الدالة فورًا مع `this` نختاره، و`bind` يرجع دالة جديدة ثُبّت فيها `this`. أما arrow functions فليس لها `this` خاص؛ تأخذه من المكان الذي كُتبت فيه.",
        en: "A quick rule: look at what is before the dot at the moment of the call. `user.greet()` → `this` is `user`. `greet()` with nothing before it → `this` is `undefined` in strict mode, and the global object in sloppy mode.\n\n`call` runs the function right away with the `this` we pass, and `bind` returns a new function with `this` fixed. Arrow functions have no `this` of their own; they take it from where they were written.",
      },
      mistake: {
        ar: "تمرير method كـ callback، مثل `setTimeout(user.greet, 0)`، ثم التفاجؤ بأن `this` لم يعد `user`. الحل: `user.greet.bind(user)` أو arrow function مثل `() => user.greet()`.",
        en: "Passing a method as a callback, like `setTimeout(user.greet, 0)`, then being surprised that `this` is no longer `user`. The fix: `user.greet.bind(user)` or an arrow function like `() => user.greet()`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind",
    ],
  },
  {
    id: "js-arrow-this",
    topic: "this-binding",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ولماذا تعمل الـ arrow function داخل `forEach` بينما تفشل الدالة العادية؟",
      en: "What does this code print? And why does the arrow function inside `forEach` work while the regular function fails?",
    },
    code: {
      language: "js",
      source: `"use strict";

const timer = {
  seconds: 0,
  addWithArrow() {
    [1, 2].forEach(() => {
      this.seconds += 1;
    });
    return this.seconds;
  },
  addWithFunction() {
    try {
      [1, 2].forEach(function () {
        this.seconds += 1;
      });
    } catch (error) {
      return error.name;
    }
  },
};

console.log(timer.addWithArrow());
console.log(timer.addWithFunction());
console.log(timer.seconds);`,
    },
    output: "2\nTypeError\n2",
    answer: {
      short: {
        ar: "الـ arrow function ليس لها `this` خاص بها؛ تأخذه من الدالة التي كُتبت داخلها، وهنا `this` هو `timer`. أما الدالة العادية داخل `forEach` فتُستدعى بدون كائن، فيكون `this` هو `undefined` في strict mode، وقراءة `this.seconds` تعطي `TypeError`. لهذا الـ arrow functions مناسبة للـ callbacks داخل الـ methods.",
        en: "An arrow function has no `this` of its own; it takes it from the function it was written in, and here that `this` is `timer`. The regular function inside `forEach` is called without an object, so `this` is `undefined` in strict mode, and reading `this.seconds` throws a `TypeError`. That is why arrow functions suit callbacks inside methods.",
      },
      deep: {
        ar: "`forEach` يستدعي الـ callback كدالة عادية، فلا يوجد شيء قبل النقطة. لذلك تأخذ الدالة العادية `this` بقيمة `undefined` في strict mode (أو الكائن العام بدونه).\n\nالـ arrow function تقرأ `this` من النطاق المحيط مثل أي متغير، ولا يمكن تغييره بـ `call` أو `bind`.\n\nالعكس مهم أيضًا: لا تستخدم arrow function كـ method في كائن. `{ seconds: 0, read: () => this.seconds }` لن يرى الكائن، لأن الـ arrow تأخذ `this` من خارج الكائن.",
        en: "`forEach` calls the callback as a plain function, with nothing before a dot. So a regular function gets `this` as `undefined` in strict mode (or the global object without it).\n\nAn arrow function reads `this` from the surrounding scope like any other variable, and `call` or `bind` cannot change it.\n\nThe reverse matters too: do not use an arrow function as a method of an object. `{ seconds: 0, read: () => this.seconds }` will not see the object, because the arrow takes `this` from outside the object.",
      },
      mistake: {
        ar: "حل المشكلة القديم بـ `const self = this` ما زال يعمل، لكن الـ arrow function أوضح. والخطأ الشائع الآخر هو كتابة كل الـ methods كـ arrow functions «احتياطًا»، فتفقد `this` الصحيح.",
        en: "The old fix, `const self = this`, still works, but an arrow function is clearer. The other common mistake is writing every method as an arrow function \"to be safe\", which loses the right `this`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this",
    ],
  },
  {
    id: "js-prototype-chain",
    topic: "this-binding",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ كيف يجد `fish` الخاصية `sound` وهي ليست فيه؟",
      en: "What does this code print? How does `fish` find the `sound` property when it does not have one?",
    },
    code: {
      language: "js",
      source: `const animal = {
  sound: "...",
  speak() {
    return this.name + " says " + this.sound;
  },
};

const cat = Object.create(animal);
cat.name = "Mishmish";
cat.sound = "meow";

const fish = Object.create(animal);
fish.name = "Nemo";

console.log(cat.speak());
console.log(fish.speak());
console.log(Object.hasOwn(fish, "sound"));
console.log("sound" in fish);

animal.sound = "?";
console.log(fish.speak());`,
    },
    output: "Mishmish says meow\nNemo says ...\nfalse\ntrue\nNemo says ?",
    answer: {
      short: {
        ar: "كل كائن له رابط إلى كائن آخر اسمه الـ prototype. عندما نطلب خاصية غير موجودة في الكائن، تبحث JavaScript في الـ prototype، ثم في الـ prototype الخاص به، وهكذا. هذه هي الـ prototype chain. `cat` له `sound` خاصة به فتغطي القيمة الموروثة، أما `fish` فيقرأها من `animal`. والرابط حي، فتغيير `animal.sound` يظهر في `fish` فورًا.",
        en: "Every object has a link to another object, its prototype. When you ask for a property the object does not have, JavaScript looks in the prototype, then in that prototype's prototype, and so on: the prototype chain. `cat` has its own `sound`, which hides the inherited one, while `fish` reads it from `animal`. The link is live, so changing `animal.sound` shows up in `fish` immediately.",
      },
      deep: {
        ar: "`Object.create(animal)` ينشئ كائنًا فارغًا ويجعل `animal` هو الـ prototype له. الـ method `speak` موجودة مرة واحدة في `animal`، لكن `this` داخلها هو الكائن الذي استدعاها، فتقرأ `name` الصحيح لكل واحد.\n\n`Object.hasOwn` يسأل عن الكائن نفسه فقط، أما `in` فيبحث في السلسلة كلها. لهذا عند المرور على المفاتيح نستخدم `Object.keys` التي ترجع الخصائص الخاصة فقط.\n\nالكتابة تنشئ عادةً خاصية في الكائن نفسه: `cat.sound = \"meow\"` أنشأ `sound` في `cat` ولم يغيّر `animal`. وهناك استثناءان: إذا كانت الخاصية الموروثة setter، يُستدعى الـ setter. وإذا كانت read-only، لا تُنشأ خاصية، ويحدث `TypeError` في strict mode.",
        en: "`Object.create(animal)` makes an empty object whose prototype is `animal`. The `speak` method exists once, in `animal`, but `this` inside it is the object that called it, so it reads the right `name` for each one.\n\n`Object.hasOwn` asks about the object itself only, while `in` searches the whole chain. That is why we use `Object.keys`, which returns own properties only, when looping over keys.\n\nWriting normally creates a property on the object itself: `cat.sound = \"meow\"` created `sound` on `cat` and did not change `animal`. There are two exceptions. If the inherited property is a setter, the setter is called instead. If it is read-only, no property is created, and in strict mode you get a `TypeError`.",
      },
      mistake: {
        ar: "الخلط بين `prototype` و`__proto__`. الخاصية `prototype` موجودة في الدوال والـ classes، وهي الكائن الذي سيصبح prototype لكل ما ننشئه بـ `new`. أما prototype أي كائن فنقرؤه بـ `Object.getPrototypeOf(obj)`.",
        en: "Confusing `prototype` with `__proto__`. The `prototype` property exists on functions and classes; it is the object that becomes the prototype of everything created with `new`. To read any object's prototype, use `Object.getPrototypeOf(obj)`.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn",
    ],
  },
  {
    id: "js-class-methods",
    topic: "this-binding",
    level: "junior",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ أين تُحفظ الـ methods في الـ class، وما الفرق مع الـ arrow function كحقل؟",
      en: "What does this code print? Where are class methods stored, and how is an arrow function field different?",
    },
    code: {
      language: "js",
      source: `class User {
  constructor(name) {
    this.name = name;
  }
  greet() {
    return "Hi " + this.name;
  }
  shout = () => this.name.toUpperCase();
}

const a = new User("Sara");
const b = new User("Omar");

console.log(typeof User);
console.log(a.greet === b.greet);
console.log(a.shout === b.shout);
console.log(Object.hasOwn(a, "greet"));

const { shout } = b;
console.log(shout());`,
    },
    output: "function\ntrue\nfalse\nfalse\nOMAR",
    answer: {
      short: {
        ar: "الـ class في JavaScript طريقة أوضح لكتابة دالة constructor مع prototype، لذلك `typeof User` يعطي `\"function\"`. الـ methods مثل `greet` توضع مرة واحدة في `User.prototype` وتشترك فيها كل النسخ. أما الحقل `shout = () => ...` فيُنشأ من جديد في كل نسخة، و`this` فيه مثبّت على النسخة، فيعمل حتى بعد فصله عن الكائن.",
        en: "A class in JavaScript is a clearer way to write a constructor function with a prototype, which is why `typeof User` is `\"function\"`. Methods like `greet` live once on `User.prototype`, shared by every instance. The field `shout = () => ...` is created again for each instance, and its `this` is fixed to that instance, so it works even after being pulled off the object.",
      },
      deep: {
        ar: "`new User(\"Sara\")` ينشئ كائنًا جديدًا، ويجعل `User.prototype` هو الـ prototype له، ثم يضع الحقول، مثل `shout`، ثم يشغّل كود الـ constructor. و`this` في الخطوتين هو الكائن الجديد. وفي الـ class التي ترث، توضع حقولها مباشرة بعد `super()`.\n\nلأن `greet` في الـ prototype، يعطي `Object.hasOwn(a, \"greet\")` القيمة `false`. ولأن `shout` حقل، فهو خاصية في كل كائن.\n\nالمقارنة: الـ method أوفر في الذاكرة. والحقل كـ arrow function مفيد عندما تمرر الدالة كـ callback، مثل event handler، لأن `this` لا يضيع. لكل اختيار ثمن.",
        en: "`new User(\"Sara\")` creates a new object, makes `User.prototype` its prototype, sets the fields, like `shout`, and then runs the constructor body. In both steps `this` is the new object. In a derived class, its fields are set right after `super()`.\n\nBecause `greet` is on the prototype, `Object.hasOwn(a, \"greet\")` is `false`. Because `shout` is a field, it is a property of each object.\n\nThe trade-off: a method saves memory. An arrow function field helps when you pass the function as a callback, such as an event handler, because `this` is not lost. Each choice has a cost.",
      },
      mistake: {
        ar: "الظن أن الـ class تنشئ نموذجًا جديدًا مختلفًا عن الـ prototypes. هي نفس الآلية بكتابة أوضح، مع فروق قليلة: الـ class لا يمكن استدعاؤها بدون `new`، وكودها يعمل في strict mode دائمًا.",
        en: "Thinking classes are a new model, different from prototypes. They are the same mechanism with clearer syntax, plus a few differences: a class cannot be called without `new`, and its code always runs in strict mode.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields",
    ],
  },
  {
    id: "js-extends-super",
    topic: "this-binding",
    level: "mid",
    prompt: {
      ar: "ماذا يطبع هذا الكود؟ ولماذا يفشل إنشاء `Broken`؟",
      en: "What does this code print? And why does creating a `Broken` fail?",
    },
    code: {
      language: "js",
      source: `class Animal {
  constructor(name) {
    this.name = name;
  }
  describe() {
    return this.name + " is an animal";
  }
}

class Dog extends Animal {
  constructor(name) {
    super(name);
    this.tricks = 0;
  }
  describe() {
    return super.describe() + " and a dog";
  }
}

class Broken extends Animal {
  constructor(name) {
    this.name = name;
  }
}

const rex = new Dog("Rex");
console.log(rex.describe());
console.log(rex instanceof Animal);

try {
  new Broken("Bob");
} catch (error) {
  console.log(error.name);
}`,
    },
    output: "Rex is an animal and a dog\ntrue\nReferenceError",
    answer: {
      short: {
        ar: "`extends` تجعل `Dog.prototype` يرث من `Animal.prototype`، لذلك `rex instanceof Animal` تعطي `true`. و`super.describe()` تستدعي نسخة الأب من الـ method ثم نضيف عليها. أما `Broken` فيفشل لأن الـ constructor في class ترث يجب أن يستدعي `super()` قبل أن يستخدم `this`، وإلا يحدث `ReferenceError`.",
        en: "`extends` makes `Dog.prototype` inherit from `Animal.prototype`, so `rex instanceof Animal` is `true`. `super.describe()` calls the parent's version of the method, and we add to it. `Broken` fails because a constructor in a derived class must call `super()` before it uses `this`; otherwise you get a `ReferenceError`.",
      },
      deep: {
        ar: "في الـ class التي ترث، الأب هو من ينشئ الكائن. لذلك لا يوجد `this` حتى يعمل `super()`. إذا لم نكتب constructor أصلًا، تضيف JavaScript واحدًا يمرر كل المعاملات إلى `super`.\n\n`instanceof` يبحث في الـ prototype chain للكائن عن `Animal.prototype`. والـ method في الابن تغطي method الأب بنفس الاسم، و`super.method()` هي الطريقة للوصول إلى نسخة الأب.\n\nنصيحة عملية: الوراثة العميقة صعبة التغيير. في كثير من الحالات يكون تركيب الكائنات (composition) أبسط من سلسلة طويلة من `extends`.",
        en: "In a derived class, the parent creates the object. So there is no `this` until `super()` runs. If you write no constructor at all, JavaScript adds one that passes every argument to `super`.\n\n`instanceof` searches the object's prototype chain for `Animal.prototype`. A child method hides the parent method with the same name, and `super.method()` is how you reach the parent's version.\n\nA practical note: deep inheritance is hard to change. In many cases composing objects is simpler than a long chain of `extends`.",
      },
      mistake: {
        ar: "استدعاء `super()` بعد سطر يستخدم `this` داخل الـ constructor، أو نسيانه تمامًا عند كتابة constructor في الـ class الابن. القاعدة: `super(...)` أول شيء.",
        en: "Calling `super()` after a line that uses `this` in the constructor, or forgetting it entirely when writing a constructor in the child class. The rule: `super(...)` comes first.",
      },
    },
    sources: [
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends",
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super",
    ],
  },
];
