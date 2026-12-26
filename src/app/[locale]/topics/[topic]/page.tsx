import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getTopic, plain, topics } from "@/interview/content";
import { pageMetadata } from "@/interview/i18n/metadata";
import { Link } from "@/interview/i18n/navigation";
import { pageLocale } from "@/interview/i18n/page";
import { LineBadge } from "@/interview/components/ui/LineBadge";
import { CourseList } from "@/interview/components/topic/CourseList";
import { PageColumn } from "@/interview/components/ui/Page";
import { InlineText } from "@/interview/components/ui/RichText";
import { linkText } from "@/interview/components/ui/styles";
import { TopicSteps } from "@/interview/components/topic/TopicSteps";

type Params = Promise<{ locale: string; topic: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await pageLocale(params);
  const topic = getTopic((await params).topic);
  return topic ? pageMetadata(locale, `/topics/${topic.id}`, { title: plain(topic.title, locale), description: plain(topic.summary, locale) }) : {};
}

export default async function TopicPage({ params }: { params: Params }) {
  const locale = await pageLocale(params);
  const topic = getTopic((await params).topic);
  if (!topic) notFound();
  const t = await getTranslations("topic");

  return (
    <PageColumn>
      <Link href="/#map" className={`${linkText} text-sm font-medium text-muted hover:text-ink`}>
        {t("allStations")}
      </Link>
      <div className="mt-3 flex items-center gap-3">
        <LineBadge track={topic.track} />
      </div>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
        <InlineText text={topic.title[locale]} />
      </h1>
      <p className="mt-3 text-lg text-muted">
        <InlineText text={topic.summary[locale]} />
      </p>
      <div className="mt-10">
        <TopicSteps topicId={topic.id} track={topic.track} />
      </div>
      <CourseList track={topic.track} />
    </PageColumn>
  );
}
