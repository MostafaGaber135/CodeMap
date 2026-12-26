"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useAccount } from "../../account/account";
import { importData } from "../../storage/actions";
import { LIMITS } from "../../storage/schema";
import { dataStore } from "../../storage/store";
import { exportFileName, exportText } from "../../storage/transfer";
import { buttonPrimary, buttonSecondary } from "../ui/styles";

function downloadJson(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Some browsers start the download after click() returns, so the address must live a little longer.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Export everything as one file, and import (merge) such a file. */
export function DataTransfer() {
  const t = useTranslations("progress");
  const signedIn = useAccount().user !== null;
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  function exportFile() {
    const now = new Date();
    downloadJson(exportFileName(now), exportText(dataStore.getSnapshot(), now));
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
    const { questions, notes, mocks } = result.data;
    setMessage({
      tone: "ok",
      text: t("importDone", {
        questions: Object.keys(questions).length,
        notes: Object.values(notes).filter((n) => n.text.trim()).length,
        mocks: mocks.length,
      }),
    });
  }

  return (
    <section id="data" aria-labelledby="data-title" className="mt-12 scroll-mt-6 rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h2 id="data-title" className="text-xl font-bold">
        {t("dataTitle")}
      </h2>
      <p className="mt-2 text-muted">{t(signedIn ? "dataIntroSignedIn" : "dataIntro")}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={exportFile} className={buttonPrimary}>
          {t("export")}
        </button>
        <label className={`${buttonSecondary} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus`}>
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
