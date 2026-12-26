import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getQuestion, getTopic, itemAfter, itemHref, plain, questions } from "@/interview/content";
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
  if (!question) return {};
  const t = await getTranslations({ locale, namespace: "question" });
  const tc = await getTranslations({ locale, namespace: "common" });
  // Not the answer itself: a link shared with a learner should not give it away.
  const description = t("metaDescription", { topic: plain(getTopic(question.topic).title, locale), level: tc(`level.${question.level}`) });
  return pageMetadata(locale, `/questions/${question.id}`, { title: plain(question.prompt, locale), description });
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
    <div className="mx-auto max-w-page px-gutter pt-page-top">
      <div className="grid gap-x-12 lg:grid-cols-[minmax(0,48rem)_minmax(19rem,1fr)]">
        <article className="min-w-0">
          <ItemHeading kind="question" topic={question.topic} level={question.level} title={question.prompt} />
          <CodeBlock source={question.code.source} language={question.code.language} label={tc("codeLabel")} className="mt-6" />
          <div className="mt-8">
            <QuestionPractice questionId={question.id} answer={<AnswerPanel question={question} />} next={next} backHref={`/topics/${question.topic}`} />
          </div>
        </article>
        <aside className="mt-8 lg:sticky lg:top-6 lg:mt-0 lg:self-start lg:pt-10">
          <NotePanel kind="question" id={question.id} />
        </aside>
      </div>
    </div>
  );
}
