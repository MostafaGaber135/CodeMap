import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTopic, topics } from "@/interview/content";
import { basePath, getDictionary } from "@/interview/i18n";
import { LineBadge } from "@/interview/components/bits";
import { InlineText } from "@/interview/components/RichText";
import { TopicSteps } from "@/interview/components/TopicSteps";

export const dynamicParams = false;

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const topic = getTopic((await params).topic);
  return { title: topic ? topic.title.ar.replace(/`/g, "") : undefined };
}

export default async function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const topic = getTopic((await params).topic);
  if (!topic) notFound();
  const t = getDictionary();

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <Link href={`${basePath()}#map`} className="text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
        {t.topic.allStations}
      </Link>
      <div className="mt-6 flex items-center gap-3">
        <LineBadge track={topic.track} />
      </div>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
        <InlineText text={topic.title.ar} />
      </h1>
      <p className="mt-3 text-lg text-muted">
        <InlineText text={topic.summary.ar} />
      </p>
      <div className="mt-10">
        <TopicSteps topicId={topic.id} color={topic.track === "javascript" ? "js" : "react"} />
      </div>
    </div>
  );
}
