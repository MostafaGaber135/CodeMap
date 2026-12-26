import { InfoArticle } from "@/interview/components/info/InfoArticle";
import { infoPageMetadata, pageLocale, type LocalePageProps } from "@/interview/i18n/page";

export const generateMetadata = infoPageMetadata("terms");

export default async function TermsPage({ params }: LocalePageProps) {
  await pageLocale(params);
  return <InfoArticle id="terms" />;
}
