import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getTopic, plain, topics } from "@/interview/content";
import { pageMetadata } from "@/interview/i18n/metadata";
import { Link } from "@/interview/i18n/navigation";
import type { AppLocale } from "@/interview/i18n/routing";
import { LineBadge } from "@/interview/components/ui/LineBadge";
import { CourseList } from "@/interview/components/topic/CourseList";
import { InlineText } from "@/interview/components/ui/RichText";
import { TopicSteps } from "@/interview/components/topic/TopicSteps";

type Params = Promise<{ locale: string; topic: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, topic: id } = await params;
  const topic = getTopic(id);
  if (!topic) return {};
  return pageMetadata(locale as AppLocale, `/topics/${topic.id}`, plain(topic.title, locale as AppLocale), plain(topic.summary, locale as AppLocale));
}

export default async function TopicPage({ params }: { params: Params }) {
  const { locale: l, topic: id } = await params;
  const locale = l as AppLocale;
  setRequestLocale(locale);
  const topic = getTopic(id);
  if (!topic) notFound();
  const t = await getTranslations("topic");

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <Link href="/#map" className="text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
        {t("allStations")}
      </Link>
      <div className="mt-6 flex items-center gap-3">
        <LineBadge track={topic.track} />
      </div>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
        <InlineText text={topic.title[locale]} />
      </h1>
      <p className="mt-3 text-lg text-muted">
        <InlineText text={topic.summary[locale]} />
      </p>
      <div className="mt-10">
        <TopicSteps topicId={topic.id} color={topic.track === "javascript" ? "js" : "react"} />
      </div>
      <CourseList track={topic.track} />
    </div>
  );
}
