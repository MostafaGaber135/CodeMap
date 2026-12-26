import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { challenges, getChallenge, plain } from "@/interview/content";
import { excerpt, pageMetadata } from "@/interview/i18n/metadata";
import { pageLocale } from "@/interview/i18n/page";
import { ChallengeWorkbench } from "@/interview/components/challenge/ChallengeWorkbench";
import { CodeBlock } from "@/interview/components/ui/CodeBlock";
import { NotePanel } from "@/interview/components/notes/NotePanel";
import { ItemHeading } from "@/interview/components/ui/ItemHeading";
import { RichText } from "@/interview/components/ui/RichText";

type Params = Promise<{ locale: string; id: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return challenges.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await pageLocale(params);
  const challenge = getChallenge((await params).id);
  if (!challenge) return {};
  return pageMetadata(locale, `/challenges/${challenge.id}`, { title: plain(challenge.title, locale), description: excerpt(plain(challenge.prompt, locale)) });
}

export default async function ChallengePage({ params }: { params: Params }) {
  const locale = await pageLocale(params);
  const challenge = getChallenge((await params).id);
  if (!challenge) notFound();
  const t = await getTranslations("challenge");

  return (
    <article className="mx-auto max-w-page px-gutter pt-page-top">
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* On desktop the task stays in view while the editor and results scroll. */}
        <div className="min-w-0 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto lg:pb-4 lg:pe-1">
          <ItemHeading kind="challenge" topic={challenge.topic} level={challenge.level} title={challenge.title} />
          <RichText text={challenge.prompt[locale]} className="mt-4 text-[1.05rem]" />
          <div className="mt-8">
            <NotePanel kind="challenge" id={challenge.id} />
          </div>
        </div>
        <ChallengeWorkbench challenge={challenge} solution={<CodeBlock source={challenge.solution} language="js" label={t("solutionTitle")} />} />
      </div>
    </article>
  );
}
