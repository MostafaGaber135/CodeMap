import { InfoArticle } from "@/interview/components/info/InfoArticle";
import { infoPageMetadata, pageLocale, type LocalePageProps } from "@/interview/i18n/page";

export const generateMetadata = infoPageMetadata("sources");

export default async function SourcesPage({ params }: LocalePageProps) {
  await pageLocale(params);
  return <InfoArticle id="sources" />;
}
