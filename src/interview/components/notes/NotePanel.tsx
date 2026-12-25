"use client";

import { useId, useRef } from "react";
import { useTranslations } from "next-intl";
import type { ItemRef } from "../../content";
import { noteKey } from "../../storage/schema";
import { NoteEditor } from "./NoteEditor";
import { useNote, type Note } from "./use-note";

interface VariantProps {
  noteId: string;
  label: string;
  note: Note;
}

/**
 * One private, plain-text note per question or challenge: beside the content from 1024 px, a
 * bottom sheet on smaller screens. Both show the same note, and CSS picks one.
 */
export function NotePanel(item: ItemRef) {
  const t = useTranslations("notes");
  const key = noteKey(item);
  const note = useNote(key);
  const label = item.kind === "question" ? t("label") : t("labelChallenge");
  return (
    <>
      <SideNote noteId={key} label={label} note={note} />
      <NoteSheet noteId={key} label={label} note={note} />
    </>
  );
}

function SideNote({ noteId, label, note }: VariantProps) {
  const t = useTranslations("notes");
  return (
    <section aria-labelledby={`${noteId}-title`} className="hidden rounded-2xl border border-line bg-surface p-4 lg:block">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 id={`${noteId}-title`} className="font-semibold">
          {t("title")}
        </h2>
      </div>
      <NoteEditor id={`${noteId}-side`} label={label} rows={6} note={note} />
      <p className="mt-1 text-xs text-muted">{t("hint")}</p>
    </section>
  );
}

/** A floating button that opens the note as a bottom sheet. */
function NoteSheet({ noteId, label, note }: VariantProps) {
  const t = useTranslations("notes");
  const tc = useTranslations("common");
  const sheet = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <button
        type="button"
        onClick={() => sheet.current?.showModal()}
        className="fixed bottom-4 end-4 z-20 inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-surface px-5 font-semibold shadow-[0_8px_24px_-12px_rgb(0_0_0/0.45)] lg:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 3.5h9l3 3v10H4z" />
          <path d="M7 9h6M7 12.5h4" />
        </svg>
        {note.hasSavedText ? t("openFilled") : t("open")}
        {note.hasSavedText ? <span aria-hidden="true" className="size-2 rounded-full bg-js" /> : null}
      </button>
      <dialog
        ref={sheet}
        aria-labelledby={titleId}
        className="note-sheet m-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-3xl border border-line bg-surface p-0 text-ink backdrop:bg-black/40 lg:hidden"
        onClick={(e) => {
          // A click on the dialog itself is a click on its backdrop.
          if (e.target === e.currentTarget) sheet.current?.close();
        }}
      >
        <div className="mx-auto max-w-2xl px-4 pb-6 pt-3 sm:px-6">
          <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-line" />
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-semibold">
              {t("title")}
            </h2>
            <button
              type="button"
              onClick={() => sheet.current?.close()}
              className="inline-flex size-10 items-center justify-center rounded-full border border-line hover:bg-surface-2"
            >
              <span className="sr-only">{tc("close")}</span>
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <NoteEditor id={`${noteId}-sheet`} label={label} rows={8} note={note} />
          <p className="mt-1 text-xs text-muted">{t("hint")}</p>
        </div>
      </dialog>
    </>
  );
}
