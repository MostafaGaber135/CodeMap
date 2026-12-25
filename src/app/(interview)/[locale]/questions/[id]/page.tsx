import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getQuestion, itemAfter, itemHref, plain, questions } from "@/interview/content";
import { pageMetadata } from "@/interview/i18n/metadata";
import { pageLocale } from "@/interview/i18n/page";
import { AnswerPanel } from "@/interview/components/question/AnswerPanel";
import { CodeBlock } from "@/interview/components/ui/CodeBlock";
import { NotePanel } from "@/interview/components/notes/NotePanel";
import { QuestionPractice } from "@/interview/components/question/QuestionPractice";
import { ItemHeading } from "@/interview/components/ui/ItemHeading";

type Params = Promise<{ locale: string; id: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return questions.map((q) => ({ id: q.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await pageLocale(params);
  const question = getQuestion((await params).id);
  return question ? pageMetadata(locale, `/questions/${question.id}`, plain(question.prompt, locale)) : {};
}

export default async function QuestionPage({ params }: { params: Params }) {
  await pageLocale(params);
  const question = getQuestion((await params).id);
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
          <ItemHeading kind="question" topic={question.topic} level={question.level} title={question.prompt} />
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
