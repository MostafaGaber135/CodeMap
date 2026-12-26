import type { InfoPage } from "../types";
import { account, exportData, githubIssues } from "./links";

export const help: InfoPage = {
  title: { ar: "المساعدة", en: "Help" },
  description: {
    ar: "كيف تتدرب على CodeMap، وأين يُحفظ تقدّمك، وكيف تنقله إلى جهاز آخر أو تبلغ عن خطأ.",
    en: "How to practise with CodeMap, where your progress is saved, and how to move it to another device or report a mistake.",
  },
  intro: {
    ar: "إجابات قصيرة عن استخدام الموقع.",
    en: "Short answers about using the site.",
  },
  sections: [
    {
      title: { ar: "كيف أبدأ؟", en: "How do I start?" },
      body: {
        ar: "اختر محطة من الخريطة. في كل سؤال اقرأ الكود وقل إجابتك بصوت مسموع، ثم اضغط «أظهر الإجابة» وقارن. بعدها اختر «كنت أعرفها» أو «لم أكن أعرفها»، ليعرف الموقع ما تحتاج إلى مراجعته.",
        en: "Choose a station on the map. For each question, read the code and say your answer out loud, then press “Show the answer” and compare. After that, choose “I knew it” or “I did not know it”, so the site knows what you need to review.",
      },
      links: [{ label: { ar: "افتح الخريطة", en: "Open the map" }, href: "/#map" }],
    },
    {
      title: { ar: "متى يعود السؤال للمراجعة؟", en: "When does a question come back for review?" },
      body: {
        ar: "السؤال الذي لم تعرفه يعود بعد يوم. إذا عرفته يعود بعد 3 أيام، ثم بعد 7 أيام، ثم يخرج من المراجعة. وإذا لم تعرفه في أي مرة يبدأ من جديد.",
        en: "A question you missed comes back after 1 day. If you know it then, it comes back after 3 days, then after 7, and then it leaves the review. If you miss it at any point, it starts again.",
      },
      links: [{ label: { ar: "مراجعة اليوم", en: "Review today" }, href: "/review" }],
    },
    {
      title: { ar: "كيف تعمل تحديات الكود؟", en: "How do the code challenges work?" },
      body: {
        ar: "تكتب الحل في الصفحة وتضغط «شغّل الكود»، فترى نتيجة كل اختبار. يعمل الكود داخل متصفحك في مساحة معزولة بدون إنترنت، ويتوقف بعد ثانيتين. وفي كل تحدٍّ تلميح وحل مقترح إذا احتجتهما.",
        en: "You write your solution on the page, press “Run the code”, and see the result of every test. The code runs inside your browser, in an isolated space with no internet, and stops after 2 seconds. Every challenge has a hint and a suggested solution if you need them.",
      },
    },
    {
      title: { ar: "أين يُحفظ تقدّمي؟", en: "Where is my progress saved?" },
      body: {
        ar: "في هذا المتصفح على هذا الجهاز. إذا مسحت بيانات المتصفح يُمسح معها. ويحذف Safari بيانات الموقع إذا لم تستخدمه 7 أيام، فسجّل الدخول ليُحفظ في حسابك أيضًا، أو صدّر نسخة من وقت لآخر.",
        en: "In this browser on this device. Clearing your browser's data clears it too. Safari also deletes a site's data when you have not used the site for 7 days, so sign in to save it in an account as well, or export a copy from time to time.",
      },
    },
    {
      title: { ar: "هل أحتاج إلى حساب؟", en: "Do I need an account?" },
      body: {
        ar: "لا. كل شيء يعمل بدون حساب. الحساب مفيد إذا كنت تتدرب على أكثر من جهاز: اضغط «المتابعة باستخدام Google» في صفحة «تقدّمي»، فيُضاف ما في متصفحك إلى حسابك، ثم سجّل الدخول بنفس الحساب على الجهاز الآخر. بعدها تتبعك إجاباتك ومواعيد المراجعة وملاحظاتك وكودك ومقابلاتك. إذا كنت بدون إنترنت أكمل كالمعتاد، ويُحفظ الجديد في حسابك عندما يعود الاتصال.\n\nإذا كانت لك ملاحظتان مختلفتان على نفس السؤال عند أول تسجيل دخول، نبقي الاثنتين في ملاحظة واحدة. وبعد ذلك يبقى الأحدث من كل شيء.\n\nيمكنك تسجيل الخروج أو حذف حسابك وكل بياناتك من نفس الصفحة في أي وقت.",
        en: "No. Everything works without one. An account helps if you practise on more than one device: press “Continue with Google” on the “My progress” page, and what is in your browser is added to your account. Then sign in with the same account on the other device. Your answers, review dates, notes, code and interviews follow you from then on. Without internet, carry on as usual: what is new goes to your account when you are connected again.\n\nIf you have two different notes on the same question when you first sign in, both are kept in one note. After that, the newer copy of each item stays.\n\nYou can sign out, or delete your account and all your data, on the same page at any time.",
      },
      links: [account],
    },
    {
      title: { ar: "كيف أنقل تقدّمي بدون حساب؟", en: "How do I move my progress without an account?" },
      body: {
        ar: "في صفحة «تقدّمي» اضغط «صدّر بياناتي»، فيُحفظ ملف على جهازك. انقل الملف إلى الجهاز الآخر، ثم افتح نفس الصفحة هناك واضغط «استورد ملفًا». يُدمج الملف مع ما هو موجود، ويبقى الأحدث من كل شيء.",
        en: "On the “My progress” page, press “Export my data” to save a file. Move the file to the other device, open the same page there and press “Import a file”. The file is merged with what is already there, and the newer copy of each item stays.",
      },
      links: [exportData],
    },
    {
      title: { ar: "أين المسارات القديمة؟", en: "Where are the old roadmaps?" },
      body: {
        ar: "أصبح CodeMap موقعًا للتدريب على مقابلات JavaScript وReact، والروابط القديمة تفتح الخريطة الجديدة. كورسات JavaScript وReact المجانية موجودة في آخر كل محطة، أما بقية المسارات فلم تعد متاحة.",
        en: "CodeMap is now a site for practising JavaScript and React interviews, and old links open the new map. The free JavaScript and React courses are at the end of each station. The other roadmaps are no longer available.",
      },
    },
    {
      title: { ar: "وجدت خطأ أو عندك اقتراح؟", en: "Found a mistake, or have an idea?" },
      body: {
        ar: "افتح issue على GitHub واذكر رابط الصفحة. تحتاج إلى حساب هناك، وما تكتبه يظهر للجميع، فلا تكتب بيانات خاصة.",
        en: "Open an issue on GitHub and include the link to the page. You need an account there, and what you write is public, so leave out private details.",
      },
      links: [githubIssues],
    },
  ],
};
