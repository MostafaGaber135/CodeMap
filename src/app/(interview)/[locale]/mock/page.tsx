import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/interview/i18n/metadata";
import type { AppLocale } from "@/interview/i18n/routing";
import { MockInterview } from "@/interview/components/mock/MockInterview";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "mock" });
  return pageMetadata(locale, "/mock", t("title"));
}

export default async function Page({ params }: { params: Params }) {
  setRequestLocale((await params).locale as AppLocale);
  return <MockInterview />;
}
