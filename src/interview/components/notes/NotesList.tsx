"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getItem, getTopic, itemHref, questionItems, type StudyItem } from "../../content";
import { formatDate } from "../../i18n/format";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { matches } from "../../logic/search";
import { parseNoteKey, type AppData, type NoteRecord } from "../../storage/schema";
import { useData, useIsClient } from "../../storage/store";
import { buttonPrimary } from "../ui/styles";
import { fieldDirection } from "../ui/field-direction";
import { LineBadge } from "../ui/LineBadge";
import { PageColumn, PageTitle } from "../ui/Page";
import { InlineText } from "../ui/RichText";

interface WrittenNote {
  item: StudyItem;
  note: NoteRecord;
}

/** Notes with text whose question or challenge still exists, newest first. */
function writtenNotes(data: AppData): WrittenNote[] {
  return Object.entries(data.notes)
    .flatMap(([key, note]) => {
      const ref = parseNoteKey(key);
      const item = ref ? getItem(ref) : undefined;
      return item && note.text.trim() ? [{ item, note }] : [];
    })
    .sort((a, b) => b.note.updatedAt.localeCompare(a.note.updatedAt));
}

/** "My notes": every note, newest first, searchable, each linking back to its question or challenge. */
export function NotesList() {
  const t = useTranslations("notesPage");
  const data = useData();
  const isClient = useIsClient();
  const [query, setQuery] = useState("");
  const inputId = useId();

  const notes = writtenNotes(data);
  const shown = notes.filter(({ item, note }) => matches(`${note.text} ${item.title.ar} ${item.title.en}`, query));

  return (
    <PageColumn>
      <PageTitle>{t("title")}</PageTitle>
      <p className="mt-3 text-lg text-muted">{t("intro")}</p>

      {!isClient ? null : notes.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <p>{t("empty")}</p>
          <Link href={itemHref(questionItems[0])} className={`${buttonPrimary} mt-5`}>
            {t("emptyAction")}
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6">
            <label htmlFor={inputId} className="font-medium">
              {t("searchLabel")}
            </label>
            <input
              id={inputId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              dir={fieldDirection(query)}
              autoComplete="off"
              className="mt-2 block min-h-12 w-full text-ellipsis rounded-xl border border-line bg-surface px-4 focus:border-ink"
            />
          </div>
          <p role="status" className="mt-6 font-semibold">
            {t("count", { count: shown.length })}
          </p>
          {shown.length === 0 ? (
            <p className="mt-3 rounded-xl bg-surface-2 px-4 py-3">{t("noResults", { query })}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {shown.map(({ item, note }) => (
                <NoteCard key={`${item.kind}:${item.id}`} item={item} note={note} />
              ))}
            </ul>
          )}
        </>
      )}
    </PageColumn>
  );
}

function NoteCard({ item, note }: WrittenNote) {
  const t = useTranslations("notesPage");
  const tc = useTranslations("common");
  const locale = useLocale();
  const text = useLocalized();
  return (
    <li>
      <Link href={itemHref(item)} className="group block rounded-2xl border border-line bg-surface p-4 hover:border-ink sm:p-5">
        <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <LineBadge track={getTopic(item.topic).track} />
          <span>{tc(item.kind)}</span>
          <span aria-hidden="true">·</span>
          <span>{t("updated", { date: formatDate(locale, note.updatedAt) })}</span>
        </span>
        <span className="mt-1.5 block font-semibold group-hover:underline group-hover:underline-offset-4">
          <InlineText text={text(item.title)} />
        </span>
        <span dir="auto" className="mt-2 line-clamp-4 max-w-text whitespace-pre-wrap wrap-anywhere border-s-2 border-js ps-3 text-muted">
          {note.text}
        </span>
      </Link>
    </li>
  );
}
