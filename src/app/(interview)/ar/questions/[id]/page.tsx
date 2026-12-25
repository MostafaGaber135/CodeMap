import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getQuestion, itemAfter, itemHref, questions } from "@/interview/content";
import { basePath, getDictionary } from "@/interview/i18n";
import { AnswerPanel } from "@/interview/components/AnswerPanel";
import { CodeBlock } from "@/interview/components/CodeBlock";
import { QuestionPractice } from "@/interview/components/QuestionPractice";
import { InlineText } from "@/interview/components/RichText";
import { StationTrail } from "@/interview/components/bits";

export const dynamicParams = false;

export function generateStaticParams() {
  return questions.map((q) => ({ id: q.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const q = getQuestion((await params).id);
  return { title: q ? q.prompt.ar.replace(/`/g, "") : undefined };
}

export default async function QuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const question = getQuestion((await params).id);
  if (!question) notFound();
  const t = getDictionary();
  const after = itemAfter({ kind: "question", id: question.id });
  const next = after
    ? { href: itemHref(after), label: t.question.next }
    : { href: `${basePath()}/mock`, label: t.mock.title };

  return (
    <article className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <StationTrail topicId={question.topic} />
      <p className="mt-6 text-sm font-medium text-muted">
        {t.question.eyebrow} · <span dir="ltr">{t.level[question.level]}</span>
      </p>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
        <InlineText text={question.prompt.ar} />
      </h1>
      <CodeBlock source={question.code.source} language={question.code.language} label={t.codeLabel} className="mt-6" />
      <div className="mt-8">
        <QuestionPractice
          questionId={question.id}
          answer={<AnswerPanel question={question} />}
          next={next}
          backHref={`${basePath()}/topics/${question.topic}`}
        />
      </div>
    </article>
  );
}
