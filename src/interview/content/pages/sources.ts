import { courses } from "../courses";
import type { InfoPage } from "../types";
import { githubIssues } from "./links";

export const sources: InfoPage = {
  title: { ar: "المصادر والشكر", en: "Sources and thanks" },
  description: {
    ar: "شكرًا لـ MDN و react.dev ولأصحاب الكورسات المجانية التي نرشحها في CodeMap.",
    en: "Thank you to MDN, react.dev and the authors of the free courses that CodeMap recommends.",
  },
  intro: {
    ar: "كتبنا الأسئلة والإجابات والتحديات لهذا الموقع، وراجعنا الإجابات على مراجع مفتوحة. وفي كل محطة نرشح كورسات مجانية. شكرًا لكل من كتب وشرح وأتاح عمله للجميع.\n\nCodeMap مشروع مستقل. وجود اسم أو رابط هنا شكر فقط، ولا يعني شراكة أو رعاية أو موافقة من أصحابه على الموقع.",
    en: "The questions, answers and challenges were written for this site, and the answers were checked against open references. Every station also recommends free courses. Thank you to everyone who writes, teaches and shares their work with all of us.\n\nCodeMap is an independent project. A name or a link here is only a thank-you. It does not mean a partnership, a sponsorship, or that its owner endorses this site.",
  },
  sections: [
    {
      title: { ar: "المراجع", en: "References" },
      body: {
        ar: "راجعنا إجابات JavaScript والـ DOM على MDN Web Docs، وإجابات React على react.dev. ابدأ منهما إذا أردت أن تقرأ أكثر.",
        en: "The JavaScript and DOM answers were checked against MDN Web Docs, and the React answers against react.dev. Start there if you want to read more.",
      },
      links: [
        { label: { ar: "MDN Web Docs", en: "MDN Web Docs" }, href: "https://developer.mozilla.org/" },
        { label: { ar: "react.dev", en: "react.dev" }, href: "https://react.dev/" },
      ],
    },
    {
      title: { ar: "الكورسات المجانية", en: "Free courses" },
      body: {
        ar: "هذه الكورسات على YouTube ملك لأصحابها، ونحن نضع روابطها فقط. إذا كنت صاحب كورس وتريد تعديل ذكره أو إزالته، اكتب لنا على GitHub.",
        en: "These YouTube courses belong to their authors, and we only link to them. If you are an author and want your course listed differently or removed, write to us on GitHub.",
      },
      courses,
      links: [githubIssues],
    },
  ],
};
