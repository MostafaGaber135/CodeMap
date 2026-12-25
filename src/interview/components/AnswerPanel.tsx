import type { Question } from "../content";
import { getDictionary } from "../i18n";
import { RichText } from "./RichText";

/** The answer to a question. No hooks: used by the question page and the mock interview. */
export function AnswerPanel({ question, headingLevel = 2 }: { question: Question; headingLevel?: 2 | 3 }) {
  const t = getDictionary();
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="space-y-8">
      <section>
        <H className="text-sm font-semibold text-muted">{t.question.output}</H>
        <pre dir="ltr" className="code-block mt-2 overflow-x-auto rounded-xl border border-line px-4 py-3 sm:px-5">
          <code>{question.output}</code>
        </pre>
      </section>

      <section className="border-s-4 border-ink ps-4 sm:ps-5">
        <H className="text-lg font-bold">{t.question.short}</H>
        <RichText text={question.answer.short.ar} className="mt-2 text-[1.08rem]" />
      </section>

      <section>
        <H className="text-lg font-bold">{t.question.deep}</H>
        <RichText text={question.answer.deep.ar} className="mt-2 text-muted" />
      </section>

      <section className="rounded-2xl bg-unknown-soft px-4 py-4 sm:px-5">
        <H className="flex items-center gap-2 text-lg font-bold text-unknown">
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M10 3 2.5 16.5h15L10 3Z" strokeLinejoin="round" />
            <path d="M10 8.5v3.5M10 14.4v.1" />
          </svg>
          {t.question.mistake}
        </H>
        <RichText text={question.answer.mistake.ar} className="mt-2" />
      </section>
    </div>
  );
}
