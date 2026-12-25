import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { pageMetadata } from "@/interview/i18n/metadata";
import type { AppLocale } from "@/interview/i18n/routing";
import { SearchView } from "@/interview/components/search/SearchView";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "search" });
  return pageMetadata(locale, "/search", t("title"));
}

export default async function Page({ params }: { params: Params }) {
  setRequestLocale((await params).locale as AppLocale);
  return (
    // The search reads its filters from the address, which is only known in the browser.
    <Suspense>
      <SearchView />
    </Suspense>
  );
}
