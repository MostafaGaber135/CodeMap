import { Suspense } from "react";
import { SearchView } from "@/interview/components/search/SearchView";
import { pageLocale, titledPageMetadata, type LocalePageProps } from "@/interview/i18n/page";

export const generateMetadata = titledPageMetadata("/search", "search");

export default async function SearchPage({ params }: LocalePageProps) {
  await pageLocale(params);
  return (
    // The search reads its filters from the address, which is only known in the browser.
    <Suspense>
      <SearchView />
    </Suspense>
  );
}
