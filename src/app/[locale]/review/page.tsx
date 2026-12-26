import { ReviewSession } from "@/interview/components/review/ReviewSession";
import { pageLocale, titledPageMetadata, type LocalePageProps } from "@/interview/i18n/page";

export const generateMetadata = titledPageMetadata("/review", "review");

export default async function ReviewPage({ params }: LocalePageProps) {
  await pageLocale(params);
  return <ReviewSession />;
}
