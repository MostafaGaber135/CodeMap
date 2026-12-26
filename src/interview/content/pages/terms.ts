import type { InfoPage } from "../types";
import { exportData, githubIssues } from "./links";

export const terms: InfoPage = {
  title: { ar: "شروط الاستخدام", en: "Terms of use" },
  description: {
    ar: "شروط قصيرة لاستخدام CodeMap، الموقع المجاني للتدريب على مقابلات البرمجة.",
    en: "Short terms for using CodeMap, a free site for practising programming interviews.",
  },
  intro: {
    ar: "CodeMap موقع مجاني للتدريب على مقابلات البرمجة. باستخدامه توافق على هذه الشروط.\n\nآخر تحديث: 26 ديسمبر 2026",
    en: "CodeMap is a free site for practising programming interviews. By using it, you agree to these terms.\n\nLast updated: 26 December 2026",
  },
  sections: [
    {
      title: { ar: "المحتوى للتعلّم", en: "The content is for learning" },
      body: {
        ar: "راجعنا الإجابات على مراجع معروفة، لكن قد يبقى فيها خطأ. الموقع للمعرفة والتدريب فقط، ولا يضمن نتيجة مقابلة أو وظيفة.",
        en: "The answers were checked against well-known references, but they may still contain mistakes. The site is for information and practice only, and does not guarantee the result of an interview or a job.",
      },
      links: [{ label: { ar: "المصادر", en: "Sources" }, href: "/sources" }],
    },
    {
      title: { ar: "إعادة نشر المحتوى", en: "Republishing the content" },
      body: {
        ar: "يمكنك مشاركة رابط أي صفحة. أما نسخ الأسئلة أو الشروح أو التحديات لنشرها في مكان آخر، فيحتاج إلى موافقة مكتوبة قبل النشر.",
        en: "You are welcome to share a link to any page. Copying the questions, explanations or challenges to publish them somewhere else needs written permission first.",
      },
      links: [githubIssues],
    },
    {
      title: { ar: "ما تكتبه أنت", en: "What you write" },
      body: {
        ar: "كودك وملاحظاتك ملكك. تبقى في متصفحك، وفي حسابك إذا سجّلت الدخول. الاحتفاظ بنسخة منها مسؤوليتك، فصدّر ملفًا من وقت لآخر.",
        en: "Your code and your notes are yours. They stay in your browser, and in your account if you sign in. Keeping a copy of them is up to you, so export a file from time to time.",
      },
      links: [exportData],
    },
    {
      title: { ar: "الحساب", en: "The account" },
      body: {
        ar: "الحساب اختياري ومجاني، ويحفظ تقدّمك على أجهزتك. استخدمه لنفسك فقط، ولا تحاول الوصول إلى بيانات غيرك أو تعطيل الخدمة. قد تتوقف هذه الخدمة لبعض الوقت أو نهائيًا، ويبقى ما في متصفحك عندك. ويمكنك حذف حسابك في أي وقت.",
        en: "The account is optional and free, and saves your progress across your devices. Use it for yourself only, and do not try to reach other people's data or to disrupt the service. This service may stop for a while or for good, and what is in your browser stays with you. You can delete your account at any time.",
      },
    },
    {
      title: { ar: "مواقع أخرى", en: "Other sites" },
      body: {
        ar: "الكورسات والمراجع التي نضع روابطها ملك لأصحابها، ولسنا مسؤولين عن محتواها أو عن أي تغيير فيها.",
        en: "The courses and references we link to belong to their owners. We are not responsible for their content or for any change to it.",
      },
    },
    {
      title: { ar: "تغيير الشروط", en: "Changes to these terms" },
      body: {
        ar: "قد نغيّر هذه الشروط أو أجزاء من الموقع. تاريخ آخر تحديث في أعلى هذه الصفحة، فراجعها من وقت لآخر.",
        en: "We may change these terms or parts of the site. The date of the last update is at the top of this page, so check it from time to time.",
      },
    },
  ],
};
