import Link from "next/link";
import { basePath, getDictionary } from "@/interview/i18n";
import { StartButton } from "@/interview/components/StartButton";
import { TopicMap } from "@/interview/components/TopicMap";
import { InlineText } from "@/interview/components/RichText";

export default function InterviewHome() {
  const t = getDictionary();
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16 lg:pt-20">
        <h1 className="max-w-3xl text-[2rem] font-bold leading-snug sm:text-5xl sm:leading-[1.25]">{t.home.title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted sm:text-xl sm:leading-relaxed">{t.home.lead}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <StartButton />
          <Link href={`${basePath()}/mock`} className="font-medium underline decoration-line decoration-2 underline-offset-[6px] hover:decoration-ink">
            {t.home.mockLink}
          </Link>
        </div>
      </section>

      <section id="map" aria-labelledby="map-title" className="mx-auto max-w-6xl scroll-mt-6 px-4 pt-6 sm:px-6">
        <div className="rounded-3xl border border-line bg-surface px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
          <h2 id="map-title" className="text-2xl font-bold">
            {t.map.title}
          </h2>
          <p className="mt-2 max-w-2xl text-muted">
            <InlineText text={t.map.intro} />
          </p>
          <div className="mt-8">
            <TopicMap />
          </div>
        </div>
      </section>
    </>
  );
}
