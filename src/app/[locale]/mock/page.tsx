import { MockInterview } from "@/interview/components/mock/MockInterview";
import { pageLocale, titledPageMetadata, type LocalePageProps } from "@/interview/i18n/page";

export const generateMetadata = titledPageMetadata("/mock", "mock");

export default async function MockPage({ params }: LocalePageProps) {
  await pageLocale(params);
  return <MockInterview />;
}
