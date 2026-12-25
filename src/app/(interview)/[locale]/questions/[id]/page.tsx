import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getQuestion, itemAfter, itemHref, plain, questions } from "@/interview/content";
import { pageMetadata } from "@/interview/i18n/metadata";
import type { AppLocale } from "@/interview/i18n/routing";
import { AnswerPanel } from "@/interview/components/question/AnswerPanel";
import { CodeBlock } from "@/interview/components/ui/CodeBlock";
import { NotePanel } from "@/interview/components/notes/NotePanel";
import { QuestionPractice } from "@/interview/components/question/QuestionPractice";
import { InlineText } from "@/interview/components/ui/RichText";
import { StationTrail } from "@/interview/components/ui/StationTrail";

type Params = Promise<{ locale: string; id: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return questions.map((q) => ({ id: q.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, id } = await params;
  const q = getQuestion(id);
  return q ? pageMetadata(locale as AppLocale, `/questions/${q.id}`, plain(q.prompt, locale as AppLocale)) : {};
}

export default async function QuestionPage({ params }: { params: Params }) {
  const { locale: l, id } = await params;
  const locale = l as AppLocale;
  setRequestLocale(locale);
  const question = getQuestion(id);
  if (!question) notFound();
  const t = await getTranslations("question");
  const tc = await getTranslations("common");
  const tm = await getTranslations("mock");
  const after = itemAfter({ kind: "question", id: question.id });
  const next = after ? { href: itemHref(after), label: t("next") } : { href: "/mock", label: tm("title") };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:pb-0">
      <div className="grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <article className="min-w-0 max-w-3xl">
          <StationTrail topicId={question.topic} />
          <p className="mt-6 text-sm font-medium text-muted">
            {t("eyebrow")} · <span dir="ltr">{tc(`level.${question.level}`)}</span>
          </p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            <InlineText text={question.prompt[locale]} />
          </h1>
          <CodeBlock source={question.code.source} language={question.code.language} label={tc("codeLabel")} className="mt-6" />
          <div className="mt-8">
            <QuestionPractice questionId={question.id} answer={<AnswerPanel question={question} />} next={next} backHref={`/topics/${question.topic}`} />
          </div>
        </article>
        <aside className="lg:sticky lg:top-6 lg:self-start lg:pt-10">
          <NotePanel kind="question" id={question.id} />
        </aside>
      </div>
    </div>
  );
}
