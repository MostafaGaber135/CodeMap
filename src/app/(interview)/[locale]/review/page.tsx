import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/interview/i18n/metadata";
import type { AppLocale } from "@/interview/i18n/routing";
import { ReviewSession } from "@/interview/components/review/ReviewSession";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "review" });
  return pageMetadata(locale, "/review", t("title"));
}

export default async function Page({ params }: { params: Params }) {
  setRequestLocale((await params).locale as AppLocale);
  return <ReviewSession />;
}
