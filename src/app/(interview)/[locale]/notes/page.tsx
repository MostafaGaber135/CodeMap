import { NotesList } from "@/interview/components/notes/NotesList";
import { pageLocale, titledPageMetadata, type LocalePageProps } from "@/interview/i18n/page";

export const generateMetadata = titledPageMetadata("/notes", "notesPage");

export default async function NotesPage({ params }: LocalePageProps) {
  await pageLocale(params);
  return <NotesList />;
}
