"use client";

import { useId } from "react";
import { buttonSecondary } from "./styles";

interface Props {
  /** Open it with ref.current.showModal(). */
  ref: React.RefObject<HTMLDialogElement | null>;
  title: string;
  /** What happens after a yes. */
  body: React.ReactNode;
  /** The way back, which changes nothing. */
  cancel: string;
  /** The buttons for yes. The dialog closes with every answer. */
  children: React.ReactNode;
}

/** A question in front of the page. Escape, or a press beside it, is the same as the way back. */
export function ConfirmDialog({ ref, title, body, cancel, children }: Props) {
  const id = useId();
  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-body`}
      className="m-auto w-[calc(100%-2*var(--spacing-gutter))] max-w-md short:max-w-2xl rounded-2xl border border-line bg-surface p-0 text-ink shadow-[0_24px_48px_-16px_rgb(0_0_0/0.45)] backdrop:bg-black/40"
      onClick={(e) => {
        // A click on the dialog itself is a click on its backdrop.
        if (e.target === e.currentTarget || (e.target as Element).closest("button")) e.currentTarget.close();
      }}
    >
      {/* When there is little room, the text scrolls and the buttons stay in view. */}
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <div className="min-h-0 overflow-y-auto px-5 pt-5 sm:px-6 sm:pt-6">
          <h2 id={`${id}-title`} className="text-xl font-bold">
            {title}
          </h2>
          <div id={`${id}-body`} className="mt-2 text-muted">
            {body}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3 p-5 sm:p-6 short:py-4">
          {children}
          {/* The browser gives this one the focus when the dialog opens: Enter alone deletes nothing. */}
          <button type="button" ref={(button) => button?.setAttribute("autofocus", "")} className={buttonSecondary}>
            {cancel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
