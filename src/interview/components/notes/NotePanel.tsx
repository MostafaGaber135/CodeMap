"use client";

import { useId, useRef } from "react";
import { useTranslations } from "next-intl";
import { useAccount } from "../../account/account";
import type { ItemRef } from "../../content";
import { noteKey } from "../../storage/schema";
import { iconButton } from "../ui/styles";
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
  const signedIn = useAccount().user !== null;
  return (
    <section aria-labelledby={`${noteId}-title`} className="hidden rounded-2xl border border-line bg-surface p-4 lg:block">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 id={`${noteId}-title`} className="font-semibold">
          {t("title")}
        </h2>
      </div>
      <NoteEditor id={`${noteId}-side`} label={label} rows={6} note={note} />
      <p className="mt-1 text-xs text-muted">{t(signedIn ? "hintSignedIn" : "hint")}</p>
    </section>
  );
}

/** A button in the page that opens the note as a bottom sheet. */
function NoteSheet({ noteId, label, note }: VariantProps) {
  const t = useTranslations("notes");
  const tc = useTranslations("common");
  const signedIn = useAccount().user !== null;
  const sheet = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <button
        type="button"
        onClick={() => sheet.current?.showModal()}
        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-surface px-5 font-semibold hover:bg-surface-2 lg:hidden"
      >
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 3.5h9l3 3v10H4z" />
          <path d="M7 9h6M7 12.5h4" />
        </svg>
        {note.hasSavedText ? t("openFilled") : t("open")}
        {note.hasSavedText ? <span aria-hidden="true" className="size-2 rounded-full bg-js" /> : null}
      </button>
      {/* An open sheet stays when a tablet is turned and the note gets its place beside the text:
          hiding it would leave the page behind it blocked. */}
      <dialog
        ref={sheet}
        aria-labelledby={titleId}
        className="m-0 mb-(--keyboard) mt-auto max-h-[calc(var(--visible-height)-1rem)] short:max-h-(--visible-height) w-full max-w-none flex-col overflow-hidden rounded-t-3xl border border-line bg-surface p-0 text-ink backdrop:bg-black/40 open:flex"
        onClick={(e) => {
          // A click on the dialog itself is a click on its backdrop.
          if (e.target === e.currentTarget) sheet.current?.close();
        }}
      >
        <div className="mx-auto w-full max-w-2xl shrink-0 px-gutter pb-2 pt-2 short:py-1">
          <div aria-hidden="true" className="mx-auto mb-2 mt-1 h-1.5 w-12 rounded-full bg-line short:hidden" />
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-semibold">
              {t("title")}
            </h2>
            <button type="button" onClick={() => sheet.current?.close()} className={iconButton}>
              <span className="sr-only">{tc("close")}</span>
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>
        <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-col overflow-y-auto overscroll-contain px-gutter pb-[calc(1rem+max(0px,var(--safe-bottom)-var(--keyboard)))]">
          <NoteEditor id={`${noteId}-sheet`} label={label} rows={8} note={note} />
          <p className="mt-1 shrink-0 text-xs text-muted">{t(signedIn ? "hintSignedIn" : "hint")}</p>
        </div>
      </dialog>
    </>
  );
}
