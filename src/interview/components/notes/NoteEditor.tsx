"use client";

import { useTranslations } from "next-intl";
import { LIMITS } from "../../storage/schema";
import { fieldDirection } from "../ui/field-direction";
import { linkQuiet } from "../ui/styles";
import type { Note } from "./use-note";

interface Props {
  id: string;
  label: string;
  rows: number;
  note: Note;
}

/**
 * The text box, what happened to the last change, and the clear and undo buttons. They are
 * siblings, so in a short sheet the text box is the part that gives way.
 */
export function NoteEditor({ id, label, rows, note }: Props) {
  const t = useTranslations("notes");
  const status = {
    idle: "",
    saving: t("saving"),
    saved: t("saved"),
    failed: t("notSaved"),
    cleared: t("cleared"),
  }[note.saveState];

  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        id={id}
        value={note.text}
        onChange={(e) => note.change(e.target.value)}
        maxLength={LIMITS.noteLength}
        rows={rows}
        placeholder={t("placeholder")}
        dir={fieldDirection(note.text)}
        spellCheck
        className="block min-h-20 w-full resize-y overscroll-contain rounded-xl border border-line bg-bg px-3.5 py-3 text-base leading-relaxed placeholder:text-muted/70 focus:border-ink focus:outline-none"
      />
      <div className="mt-1 flex min-h-target shrink-0 flex-wrap items-center justify-between gap-x-3 text-sm">
        <p role="status" aria-live="polite" className={note.saveState === "failed" ? "font-medium text-unknown" : "text-muted"}>
          {note.saveState === "saved" ? (
            <svg viewBox="0 0 16 16" className="me-1 inline size-3.5 align-[-2px] text-known" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8.5l3 3 7-7.5" />
            </svg>
          ) : null}
          {status}
          {note.canUndo ? (
            <button type="button" onClick={note.undo} className={`${linkQuiet} ms-2 font-semibold text-ink`}>
              {t("undo")}
            </button>
          ) : null}
        </p>
        {note.text ? (
          <button type="button" onClick={note.clear} className={linkQuiet}>
            {t("clear")}
          </button>
        ) : null}
      </div>
    </>
  );
}
