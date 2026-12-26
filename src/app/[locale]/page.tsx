import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/interview/i18n/metadata";
import { Link } from "@/interview/i18n/navigation";
import { pageLocale, type LocalePageProps } from "@/interview/i18n/page";
import { linkSecondary } from "@/interview/components/ui/styles";
import { HomeDue } from "@/interview/components/home/HomeDue";
import { InlineText } from "@/interview/components/ui/RichText";
import { StartButton } from "@/interview/components/home/StartButton";
import { TopicMap } from "@/interview/components/home/TopicMap";

export async function generateMetadata({ params }: LocalePageProps): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata(locale, "", { title: t("title"), description: t("description") });
}

export default async function InterviewHome({ params }: LocalePageProps) {
  await pageLocale(params);
  const t = await getTranslations("home");
  const tm = await getTranslations("map");

  return (
    <>
      <section className="mx-auto max-w-page px-gutter pt-[min(clamp(3rem,1rem+6.25vw,5rem),10svh)] pb-8">
        <h1 className="max-w-3xl text-hero font-bold leading-[1.3]">{t("title")}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted sm:text-xl sm:leading-relaxed">{t("lead")}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <StartButton />
          <Link href="/mock" className={linkSecondary}>
            {t("mockLink")}
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-page px-gutter">
        <HomeDue />
      </div>

      <section id="map" aria-labelledby="map-title" className="mx-auto max-w-page scroll-mt-6 px-gutter pt-6">
        <div className="rounded-3xl border border-line bg-surface px-[clamp(0.7rem,3.5vw,2.5rem)] py-[clamp(1.75rem,3.5vw,2.25rem)]">
          <h2 id="map-title" className="text-2xl font-bold">
            {tm("title")}
          </h2>
          <p className="mt-2 max-w-2xl text-muted">
            <InlineText text={tm("intro")} />
          </p>
          <div className="mt-6">
            <TopicMap />
          </div>
        </div>
      </section>
    </>
  );
}
