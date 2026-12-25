import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { pageMetadata } from "@/interview/i18n/metadata";
import { Link } from "@/interview/i18n/navigation";
import { routing, type AppLocale } from "@/interview/i18n/routing";
import { linkSecondary } from "@/interview/components/ui/styles";
import { HomeDue } from "@/interview/components/home/HomeDue";
import { InlineText } from "@/interview/components/ui/RichText";
import { StartButton } from "@/interview/components/home/StartButton";
import { TopicMap } from "@/interview/components/home/TopicMap";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  return hasLocale(routing.locales, locale) ? pageMetadata(locale, "") : {};
}

export default async function InterviewHome({ params }: { params: Params }) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tm = await getTranslations("map");

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16 lg:pt-20">
        <h1 className="max-w-3xl text-[2rem] font-bold leading-snug sm:text-5xl sm:leading-[1.25]">{t("title")}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted sm:text-xl sm:leading-relaxed">{t("lead")}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <StartButton />
          <Link href="/mock" className={linkSecondary}>
            {t("mockLink")}
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <HomeDue />
      </div>

      <section id="map" aria-labelledby="map-title" className="mx-auto max-w-6xl scroll-mt-6 px-4 pt-6 sm:px-6">
        <div className="rounded-3xl border border-line bg-surface px-4 py-7 sm:px-8 lg:px-10 lg:py-9">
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
