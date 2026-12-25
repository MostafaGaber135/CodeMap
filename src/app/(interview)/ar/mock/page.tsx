import type { Metadata } from "next";
import { getDictionary } from "@/interview/i18n";
import { MockInterview } from "@/interview/components/MockInterview";

export const metadata: Metadata = { title: getDictionary().mock.title };

export default function MockPage() {
  return <MockInterview />;
}
