import type { InfoPage } from "../types";
import { account, exportData, githubIssues } from "./links";

// Every sentence here describes what the code does. When it changes what is saved
// (storage/schema.ts), what an account keeps (account/sync.ts, supabase/migrations), the language cookie (i18n/routing.ts) or where the site is hosted, change
// this page and its date too.
export const privacy: InfoPage = {
  title: { ar: "الخصوصية", en: "Privacy" },
  description: {
    ar: "بدون حساب يبقى تقدّمك وملاحظاتك وكودك في متصفحك. وإذا سجّلت الدخول، تعرف هنا ما يُحفظ في حسابك وكيف تحذفه.",
    en: "Without an account, your progress, notes and code stay in your browser. If you sign in, this page says what your account keeps and how to delete it.",
  },
  intro: {
    ar: "الحساب في CodeMap اختياري. بدون حساب، يبقى تقدّمك وملاحظاتك والكود الذي تكتبه في متصفحك، ولا يُرسل إلينا. وإذا سجّلت الدخول، تُحفظ نسخة منه في حسابك.\n\nآخر تحديث: 26 ديسمبر 2026",
    en: "An account on CodeMap is optional. Without one, your progress, your notes and the code you write stay in your browser and are not sent to us. If you sign in, a copy is saved in your account.\n\nLast updated: 26 December 2026",
  },
  sections: [
    {
      title: { ar: "ما يُحفظ في متصفحك", en: "What is saved in your browser" },
      body: {
        ar: "يحفظ الموقع هذه الأشياء على جهازك، في `localStorage`، لتكمل من حيث توقفت:",
        en: "The site keeps these on your device, in `localStorage`, so you can continue where you stopped:",
      },
      list: [
        { ar: "الأسئلة التي عرفتها أو لم تعرفها، ومواعيد مراجعتها", en: "The questions you knew or missed, and when they come back for review" },
        { ar: "التحديات التي نجحت فيها، وآخر كود كتبته", en: "The challenges you passed, and the last code you wrote" },
        { ar: "ملاحظاتك", en: "Your notes" },
        { ar: "مقابلاتك التجريبية ونتائجها", en: "Your mock interviews and their results" },
        { ar: "الوضع الفاتح أو الداكن، إذا اخترته", en: "Light or dark mode, if you chose one" },
        { ar: "إذا سجّلت الدخول: بريدك، وما يُبقيك مسجّلًا للدخول", en: "If you sign in: your email, and what keeps you signed in" },
      ],
    },
    {
      id: "account",
      title: { ar: "ما يُحفظ إذا سجّلت الدخول", en: "What is saved if you sign in" },
      body: {
        ar: "تسجيل الدخول اختياري، ويكون باستخدام Google. ترى Google أنك تسجّل الدخول إلى CodeMap، ولا نرى نحن كلمة مرورك. يُحفظ حسابك وبياناتك في قاعدة بيانات على Supabase، ولا يصل إليها مستخدم آخر:",
        en: "Signing in is optional and uses Google. Google sees that you sign in to CodeMap, and we never see your password. Your account and your data are kept in a database at Supabase, where no other user can reach them:",
      },
      list: [
        { ar: "من Google: بريدك واسمك ورابط صورتك. نعرض لك بريدك، ولا نستخدم الاسم ولا الصورة", en: "From Google: your email, your name and the link to your picture. We show you your email, and do not use the name or the picture" },
        { ar: "إجاباتك ومواعيد المراجعة، والتحديات التي نجحت فيها وآخر كود كتبته، وملاحظاتك، ونتائج مقابلاتك", en: "Your answers and review dates, the challenges you passed and the last code you wrote, your notes, and your interview results" },
        { ar: "وقت آخر حفظ", en: "The time of the last save" },
      ],
      links: [account, { label: { ar: "سياسة الخصوصية في Supabase", en: "Supabase's privacy policy" }, href: "https://supabase.com/privacy" }],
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
        ar: "لا توجد إعلانات ولا أدوات تتبع أو إحصاءات، ولا نبيع بياناتك ولا نشاركها. والكود الذي تكتبه في التحديات يعمل داخل متصفحك في مساحة معزولة لا تصل إلى حسابك.",
        en: "There are no ads, and no tracking or analytics tools. We do not sell or share your data. The code you write in the challenges runs inside your browser, in an isolated space that cannot reach your account.",
      },
    },
    {
      title: { ar: "الاستضافة", en: "Hosting" },
      body: {
        ar: "الموقع مستضاف على Vercel. ومثل أي استضافة، تصل إلى Vercel مع كل طلب بيانات تقنية: عنوان الـ IP ونوع المتصفح ورابط الصفحة، وفيه كلمات البحث إذا استخدمت البحث. لا يوجد بينها تقدّمك ولا ملاحظاتك ولا كودك. وإذا سجّلت الدخول، تصل نفس البيانات التقنية إلى Supabase مع كل حفظ.",
        en: "The site is hosted on Vercel. Like any host, Vercel receives technical data with each request: your IP address, your browser type and the address of the page, which includes your search words when you use the search. Your progress, your notes and your code are not part of it. If you sign in, Supabase receives the same technical data with each save.",
      },
      links: [{ label: { ar: "سياسة الخصوصية في Vercel", en: "Vercel's privacy notice" }, href: "https://vercel.com/legal/privacy-notice" }],
    },
    {
      title: { ar: "مواقع أخرى", en: "Other sites" },
      body: {
        ar: "روابط الكورسات تفتح YouTube، وروابط المراجع وGitHub تفتح مواقعها. لكل موقع سياسة خصوصية خاصة به، ولا نرسل إليه شيئًا مما حفظته هنا.",
        en: "Course links open YouTube, and the links to references and to GitHub open those sites. Each one has its own privacy policy, and nothing you saved here is passed to it.",
      },
    },
    {
      title: { ar: "حذف بياناتك أو أخذ نسخة منها", en: "Deleting your data or keeping a copy" },
      body: {
        ar: "إذا كان لك حساب، فاضغط «احذف حسابي وبياناتي» في صفحة «تقدّمي»: يُحذف الحساب وكل ما فيه من قاعدة البيانات ومن هذا المتصفح. قد تبقى نسخة احتياطية عند Supabase لأيام قبل أن تُحذف وحدها، والجهاز الآخر الذي استخدمته يُبقي نسخته حتى تمسحها منه. وبدون حساب، امسح بيانات هذا الموقع من إعدادات متصفحك.\n\nولأخذ نسخة، صدّر ملفًا من صفحة «تقدّمي»: يُحفظ على جهازك ولا يمر بأي خادم.",
        en: "If you have an account, press “Delete my account and data” on the “My progress” page: the account and everything in it is deleted from the database and from this browser. A backup at Supabase may exist for some days before it is deleted too, and another device you used keeps its copy until you clear it there. Without an account, clear this site's data in your browser settings.\n\nTo keep a copy, export a file from the “My progress” page: it is saved on your device and does not pass through any server.",
      },
      links: [account, exportData],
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
