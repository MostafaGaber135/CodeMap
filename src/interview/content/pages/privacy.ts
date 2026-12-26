import type { InfoPage } from "../types";
import { exportData, githubIssues } from "./links";

// Every sentence here describes what the code does. When it changes what is saved
// (storage/schema.ts), the language cookie (i18n/routing.ts) or where the site is hosted, change
// this page and its date too.
export const privacy: InfoPage = {
  title: { ar: "الخصوصية", en: "Privacy" },
  description: {
    ar: "CodeMap يعمل بدون حسابات: تقدّمك وملاحظاتك والكود الذي تكتبه تبقى في متصفحك.",
    en: "CodeMap works without accounts: your progress, your notes and the code you write stay in your browser.",
  },
  intro: {
    ar: "CodeMap يعمل بدون حسابات. تقدّمك وملاحظاتك والكود الذي تكتبه تبقى في متصفحك، ولا تُرسل إلينا.\n\nآخر تحديث: 26 ديسمبر 2026",
    en: "CodeMap works without accounts. Your progress, your notes and the code you write stay in your browser and are not sent to us.\n\nLast updated: 26 December 2026",
  },
  sections: [
    {
      title: { ar: "ما يُحفظ في متصفحك", en: "What is saved in your browser" },
      body: {
        ar: "يحفظ الموقع هذه الأشياء على جهازك فقط، في `localStorage`، لتكمل من حيث توقفت:",
        en: "The site keeps these on your device only, in `localStorage`, so you can continue where you stopped:",
      },
      list: [
        { ar: "الأسئلة التي عرفتها أو لم تعرفها، ومواعيد مراجعتها", en: "The questions you knew or missed, and when they come back for review" },
        { ar: "التحديات التي نجحت فيها، وآخر كود كتبته", en: "The challenges you passed, and the last code you wrote" },
        { ar: "ملاحظاتك", en: "Your notes" },
        { ar: "مقابلاتك التجريبية ونتائجها", en: "Your mock interviews and their results" },
        { ar: "الوضع الفاتح أو الداكن، إذا اخترته", en: "Light or dark mode, if you chose one" },
      ],
    },
    {
      title: { ar: "ملف cookie واحد، للغة", en: "One cookie, for the language" },
      body: {
        ar: "عندما تغيّر لغة الموقع، نحفظ اختيارك في cookie اسمه `NEXT_LOCALE` لمدة تصل إلى سنة، ليفتح الموقع بهذه اللغة في المرة القادمة. قيمته `ar` أو `en` فقط، ولا توجد cookies أخرى.",
        en: "When you change the site's language, your choice is kept in a cookie called `NEXT_LOCALE` for up to one year, so the site opens in that language next time. Its value is only `ar` or `en`, and there are no other cookies.",
      },
    },
    {
      title: { ar: "ما لا يوجد هنا", en: "What you will not find here" },
      body: {
        ar: "لا توجد حسابات ولا إعلانات ولا أدوات تتبع أو إحصاءات. والكود الذي تكتبه في التحديات يعمل داخل متصفحك، ولا يُرسل إلى أي خادم.",
        en: "There are no accounts, no ads, and no tracking or analytics tools. The code you write in the challenges runs inside your browser and is not sent to any server.",
      },
    },
    {
      title: { ar: "الاستضافة", en: "Hosting" },
      body: {
        ar: "الموقع مستضاف على Vercel. ومثل أي استضافة، تصل إلى Vercel مع كل طلب بيانات تقنية: عنوان الـ IP ونوع المتصفح ورابط الصفحة، وفيه كلمات البحث إذا استخدمت البحث. لا يوجد بينها تقدّمك ولا ملاحظاتك ولا كودك.",
        en: "The site is hosted on Vercel. Like any host, Vercel receives technical data with each request: your IP address, your browser type and the address of the page, which includes your search words when you use the search. Your progress, your notes and your code are not part of it.",
      },
      links: [{ label: { ar: "سياسة الخصوصية في Vercel", en: "Vercel's privacy notice" }, href: "https://vercel.com/legal/privacy-notice" }],
    },
    {
      title: { ar: "مواقع أخرى", en: "Other sites" },
      body: {
        ar: "روابط الكورسات تفتح YouTube، وروابط المراجع و GitHub تفتح مواقعها. لكل موقع سياسة خصوصية خاصة به، ولا نرسل إليه شيئًا مما حفظته هنا.",
        en: "Course links open YouTube, and the links to references and to GitHub open those sites. Each one has its own privacy policy, and nothing you saved here is passed to it.",
      },
    },
    {
      title: { ar: "حذف بياناتك أو أخذ نسخة منها", en: "Deleting your data or keeping a copy" },
      body: {
        ar: "لحذف كل شيء، امسح بيانات هذا الموقع من إعدادات متصفحك. ولأخذ نسخة، صدّر ملفًا من صفحة «تقدّمي»: يُحفظ على جهازك ولا يمر بأي خادم.",
        en: "To delete everything, clear this site's data in your browser settings. To keep a copy, export a file from the “My progress” page: it is saved on your device and does not pass through any server.",
      },
      links: [exportData],
    },
    {
      title: { ar: "عندك سؤال؟", en: "Questions?" },
      body: {
        ar: "اسأل على GitHub. ما تكتبه هناك يظهر للجميع، فلا تكتب بيانات خاصة.",
        en: "Ask on GitHub. What you write there is public, so leave out private details.",
      },
      links: [githubIssues],
    },
  ],
};
