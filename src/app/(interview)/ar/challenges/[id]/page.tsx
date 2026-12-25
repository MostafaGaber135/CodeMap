import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { challenges, getChallenge } from "@/interview/content";
import { getDictionary } from "@/interview/i18n";
import { ChallengeWorkbench } from "@/interview/components/ChallengeWorkbench";
import { CodeBlock } from "@/interview/components/CodeBlock";
import { InlineText, RichText } from "@/interview/components/RichText";
import { StationTrail } from "@/interview/components/bits";

export const dynamicParams = false;

export function generateStaticParams() {
  return challenges.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const c = getChallenge((await params).id);
  return { title: c ? c.title.ar.replace(/`/g, "") : undefined };
}

export default async function ChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const challenge = getChallenge((await params).id);
  if (!challenge) notFound();
  const t = getDictionary();

  return (
    <article className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="min-w-0 lg:sticky lg:top-8 lg:self-start">
          <StationTrail topicId={challenge.topic} />
          <p className="mt-6 text-sm font-medium text-muted">
            {t.challenge.eyebrow} · <span dir="ltr">{t.level[challenge.level]}</span>
          </p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            <InlineText text={challenge.title.ar} />
          </h1>
          <RichText text={challenge.prompt.ar} className="mt-4 text-[1.05rem]" />
        </div>
        <ChallengeWorkbench
          challenge={challenge}
          solution={<CodeBlock source={challenge.solution} language="js" label={t.challenge.solutionTitle} />}
        />
      </div>
    </article>
  );
}
