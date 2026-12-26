"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { RichText } from "../ui/RichText";

/** On Arabic pages: the interview answer in English, behind a button. */
export function EnglishAnswer({ text }: { text: string }) {
  const t = useTranslations("question");
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="mt-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-target items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:bg-surface-2"
      >
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="10" cy="10" r="7.5" />
          <path d="M2.5 10h15M10 2.5c2.2 2.3 2.2 12.7 0 15M10 2.5c-2.2 2.3-2.2 12.7 0 15" />
        </svg>
        {open ? t("hideEnglish") : t("showEnglish")}
      </button>
      <div id={id} hidden={!open} className="mt-3 rounded-xl bg-surface-2 px-4 py-3">
        <p className="sr-only">{t("englishTitle")}</p>
        <div lang="en" dir="ltr" className="text-start">
          <RichText text={text} className="text-[1.02rem] leading-relaxed" />
        </div>
      </div>
    </div>
  );
}
