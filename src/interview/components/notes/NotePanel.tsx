"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { clearNote, noteKey, setNote, type NoteKind } from "../../storage/actions";
import { LIMITS } from "../../storage/schema";
import { useData } from "../../storage/store";

type SaveState = "idle" | "saving" | "saved" | "failed" | "cleared";

const SAVE_DELAY_MS = 600;

/**
 * One private, plain-text note per question or challenge. Beside the content from 1024 px, a
 * bottom sheet on smaller screens. Saves by itself a moment after typing stops, says when it saved,
 * and can be cleared with undo.
 */
export function NotePanel({ kind, id }: { kind: NoteKind; id: string }) {
  const t = useTranslations("notes");
  const tc = useTranslations("common");
  const key = noteKey(kind, id);
  const data = useData();
  const saved = data.notes[key]?.text ?? "";
  const [draft, setDraft] = useState<string | null>(null);
  const [state, setState] = useState<SaveState>("idle");
  const [undoText, setUndoText] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef<string | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const sheetTitle = useId();
  const text = draft ?? saved;

  function save(value: string) {
    pending.current = null;
    setState(setNote(key, value) ? "saved" : "failed");
  }

  function onChange(value: string) {
    setDraft(value);
    setUndoText(null);
    setState("saving");
    pending.current = value;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save(value), SAVE_DELAY_MS);
  }

  // Never lose the last keystrokes: save on leaving the page or the component.
  useEffect(() => {
    const flush = () => {
      if (pending.current !== null) {
        clearTimeout(timer.current);
        setNote(key, pending.current);
        pending.current = null;
      }
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [key]);

  function clear() {
    clearTimeout(timer.current);
    pending.current = null;
    const previous = clearNote(key);
    setDraft("");
    setUndoText(previous || text);
    setState("cleared");
  }

  function undo() {
    if (undoText === null) return;
    setDraft(undoText);
    setUndoText(null);
    save(undoText);
  }

  const label = kind === "question" ? t("label") : t("labelChallenge");
  const status =
    state === "saving" ? t("saving") : state === "saved" ? t("saved") : state === "failed" ? t("notSaved") : state === "cleared" ? t("cleared") : "";

  const editor = (idSuffix: string) => (
    <div>
      <label htmlFor={`${key}-${idSuffix}`} className="sr-only">
        {label}
      </label>
      <textarea
        id={`${key}-${idSuffix}`}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        maxLength={LIMITS.noteLength}
        rows={idSuffix === "sheet" ? 8 : 6}
        placeholder={t("placeholder")}
        dir="auto"
        spellCheck
        className="block w-full resize-y rounded-xl border border-line bg-bg px-3.5 py-3 text-[0.98rem] leading-relaxed placeholder:text-muted/70 focus:border-ink focus:outline-none"
      />
      <div className="mt-2 flex min-h-8 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
        <p role="status" aria-live="polite" className={state === "failed" ? "font-medium text-unknown" : "text-muted"}>
          {state === "saved" ? (
            <svg viewBox="0 0 16 16" className="me-1 inline size-3.5 align-[-2px] text-known" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8.5l3 3 7-7.5" />
            </svg>
          ) : null}
          {status}
          {state === "cleared" && undoText ? (
            <button type="button" onClick={undo} className="ms-2 font-semibold text-ink underline underline-offset-4">
              {t("undo")}
            </button>
          ) : null}
        </p>
        {text ? (
          <button type="button" onClick={clear} className="text-muted underline underline-offset-4 hover:text-ink">
            {t("clear")}
          </button>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop: beside the content. */}
      <section aria-labelledby={`${key}-title`} className="hidden rounded-2xl border border-line bg-surface p-4 lg:block">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 id={`${key}-title`} className="font-semibold">
            {t("title")}
          </h2>
        </div>
        {editor("side")}
        <p className="mt-1 text-xs text-muted">{t("hint")}</p>
      </section>

      {/* Phones and tablets: a button that opens a bottom sheet. */}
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
        {saved ? t("openFilled") : t("open")}
        {saved ? <span aria-hidden="true" className="size-2 rounded-full bg-js" /> : null}
      </button>
      <dialog
        ref={sheet}
        aria-labelledby={sheetTitle}
        className="note-sheet m-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-3xl border border-line bg-surface p-0 text-ink backdrop:bg-black/40 lg:hidden"
        onClick={(e) => {
          if (e.target === e.currentTarget) sheet.current?.close();
        }}
      >
        <div className="mx-auto max-w-2xl px-4 pb-6 pt-3 sm:px-6">
          <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-line" />
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id={sheetTitle} className="text-lg font-semibold">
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
          {editor("sheet")}
          <p className="mt-1 text-xs text-muted">{t("hint")}</p>
        </div>
      </dialog>
    </>
  );
}
