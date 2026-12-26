import { ProgressView } from "@/interview/components/progress/ProgressView";
import { pageLocale, titledPageMetadata, type LocalePageProps } from "@/interview/i18n/page";

export const generateMetadata = titledPageMetadata("/progress", "progress");

export default async function ProgressPage({ params }: LocalePageProps) {
  await pageLocale(params);
  return <ProgressView />;
}
