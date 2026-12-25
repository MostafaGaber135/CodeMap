import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/interview/i18n/metadata";
import type { AppLocale } from "@/interview/i18n/routing";
import { NotesList } from "@/interview/components/notes/NotesList";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "notesPage" });
  return pageMetadata(locale, "/notes", t("title"));
}

export default async function Page({ params }: { params: Params }) {
  setRequestLocale((await params).locale as AppLocale);
  return <NotesList />;
}
