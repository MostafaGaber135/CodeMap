"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getChallenge, getQuestion, getTopic, itemHref, studyRoute } from "../../content";
import { formatDate } from "../../i18n/format";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { matches } from "../../logic/search";
import { useData, useIsClient } from "../../storage/store";
import { buttonPrimary } from "../ui/styles";
import { LineBadge } from "../ui/LineBadge";
import { InlineText } from "../ui/RichText";

/** "My notes": every note, newest first, searchable, each linking back to its question or challenge. */
export function NotesList() {
  const t = useTranslations("notesPage");
  const tc = useTranslations("common");
  const locale = useLocale();
  const text = useLocalized();
  const data = useData();
  const isClient = useIsClient();
  const [query, setQuery] = useState("");
  const inputId = useId();

  const notes = Object.entries(data.notes)
    .filter(([, n]) => n.text.trim())
    .map(([key, note]) => {
      const [kind, id] = key.split(":") as ["question" | "challenge", string];
      const item = kind === "question" ? getQuestion(id) : getChallenge(id);
      if (!item) return null;
      const title = kind === "question" ? getQuestion(id)!.prompt : getChallenge(id)!.title;
      return { key, kind, id, note, title, topic: getTopic(item.topic) };
    })
    .filter((n): n is NonNullable<typeof n> => n !== null)
    .sort((a, b) => b.note.updatedAt.localeCompare(a.note.updatedAt));

  const shown = notes.filter((n) => matches(`${n.note.text} ${n.title.ar} ${n.title.en}`, query));
  const first = studyRoute.find((s) => s.kind === "question");

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-3xl font-bold sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 text-lg text-muted">{t("intro")}</p>

      {!isClient ? null : notes.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <p>{t("empty")}</p>
          {first ? (
            <Link href={itemHref(first)} className={`${buttonPrimary} mt-5`}>
              {t("emptyAction")}
            </Link>
          ) : null}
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
              dir="auto"
              autoComplete="off"
              className="mt-2 block min-h-12 w-full rounded-xl border border-line bg-surface px-4 focus:border-ink"
            />
          </div>
          <p role="status" className="mt-6 font-semibold">
            {t("count", { count: shown.length })}
          </p>
          {shown.length === 0 ? (
            <p className="mt-3 rounded-xl bg-surface-2 px-4 py-3">{t("noResults", { query })}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {shown.map((n) => (
                <li key={n.key}>
                  <Link href={itemHref(n)} className="group block rounded-2xl border border-line bg-surface p-4 hover:border-ink sm:p-5">
                    <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
                      {n.topic ? <LineBadge track={n.topic.track} /> : null}
                      <span>{n.kind === "question" ? tc("question") : tc("challenge")}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t("updated", { date: formatDate(locale, n.note.updatedAt) })}</span>
                    </span>
                    <span className="mt-1.5 block font-semibold group-hover:underline group-hover:underline-offset-4">
                      <InlineText text={text(n.title)} />
                    </span>
                    <span dir="auto" className="mt-2 line-clamp-4 block whitespace-pre-wrap border-s-2 border-js ps-3 text-muted">
                      {n.note.text}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
