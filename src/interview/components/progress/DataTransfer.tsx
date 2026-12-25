"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { importData } from "../../storage/actions";
import { LIMITS } from "../../storage/schema";
import { dataStore } from "../../storage/store";
import { exportFileName, exportText } from "../../storage/transfer";
import { buttonPrimary } from "../ui/styles";

/** Export everything as one file, and import (merge) such a file. */
export function DataTransfer() {
  const t = useTranslations("progress");
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  function exportFile() {
    const now = new Date();
    const blob = new Blob([exportText(dataStore.getSnapshot(), now)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = exportFileName(now);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (file.size > LIMITS.importBytes) {
      setMessage({ tone: "error", text: t("importTooBig") });
      return;
    }
    const result = importData(await file.text());
    if (input.current) input.current.value = "";
    if (!result.ok) {
      setMessage({ tone: "error", text: result.reason === "too-big" ? t("importTooBig") : t("importFailed") });
      return;
    }
    const d = result.data;
    setMessage({
      tone: "ok",
      text: t("importDone", {
        questions: Object.keys(d.questions).length,
        notes: Object.values(d.notes).filter((n) => n.text.trim()).length,
        mocks: d.mocks.length,
      }),
    });
  }

  return (
    <section id="data" aria-labelledby="data-title" className="mt-12 scroll-mt-6 rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h2 id="data-title" className="text-xl font-bold">
        {t("dataTitle")}
      </h2>
      <p className="mt-2 text-muted">{t("dataIntro")}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={exportFile} className={buttonPrimary}>
          {t("export")}
        </button>
        <label className="inline-flex min-h-12 cursor-pointer items-center rounded-full border-2 border-ink px-6 font-semibold hover:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
          <input ref={input} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          {t("import")}
        </label>
      </div>
      <p className="mt-3 text-sm text-muted">{t("importHint")}</p>
      <p role="status" className={`mt-3 min-h-6 ${message?.tone === "error" ? "font-medium text-unknown" : "text-known"}`}>
        {message?.text ?? ""}
      </p>
    </section>
  );
}
