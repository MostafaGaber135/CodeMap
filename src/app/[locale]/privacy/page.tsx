import { InfoArticle } from "@/interview/components/info/InfoArticle";
import { infoPageMetadata, pageLocale, type LocalePageProps } from "@/interview/i18n/page";

export const generateMetadata = infoPageMetadata("privacy");

export default async function PrivacyPage({ params }: LocalePageProps) {
  await pageLocale(params);
  return <InfoArticle id="privacy" />;
}
