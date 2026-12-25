import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { challenges, getChallenge, plain } from "@/interview/content";
import { pageMetadata } from "@/interview/i18n/metadata";
import type { AppLocale } from "@/interview/i18n/routing";
import { ChallengeWorkbench } from "@/interview/components/challenge/ChallengeWorkbench";
import { CodeBlock } from "@/interview/components/ui/CodeBlock";
import { NotePanel } from "@/interview/components/notes/NotePanel";
import { InlineText, RichText } from "@/interview/components/ui/RichText";
import { StationTrail } from "@/interview/components/ui/StationTrail";

type Params = Promise<{ locale: string; id: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return challenges.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, id } = await params;
  const c = getChallenge(id);
  return c ? pageMetadata(locale as AppLocale, `/challenges/${c.id}`, plain(c.title, locale as AppLocale)) : {};
}

export default async function ChallengePage({ params }: { params: Params }) {
  const { locale: l, id } = await params;
  const locale = l as AppLocale;
  setRequestLocale(locale);
  const challenge = getChallenge(id);
  if (!challenge) notFound();
  const t = await getTranslations("challenge");
  const tc = await getTranslations("common");

  return (
    <article className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:pb-0">
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* On desktop the task stays in view while the editor and results scroll. */}
        <div className="min-w-0 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto lg:pb-4 lg:pe-1">
          <StationTrail topicId={challenge.topic} />
          <p className="mt-6 text-sm font-medium text-muted">
            {t("eyebrow")} · <span dir="ltr">{tc(`level.${challenge.level}`)}</span>
          </p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            <InlineText text={challenge.title[locale]} />
          </h1>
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
