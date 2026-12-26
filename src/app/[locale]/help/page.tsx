import { InfoArticle } from "@/interview/components/info/InfoArticle";
import { infoPageMetadata, pageLocale, type LocalePageProps } from "@/interview/i18n/page";

export const generateMetadata = infoPageMetadata("help");

export default async function HelpPage({ params }: LocalePageProps) {
  await pageLocale(params);
  return <InfoArticle id="help" />;
}
