"use client";

import { useTranslations } from "next-intl";
import { useStorageStatus } from "../../storage/store";

/** Shown only when the browser refuses to save. The page keeps working from memory. */
export function StorageNotice() {
  const t = useTranslations("storage");
  const status = useStorageStatus();
  if (status === "ok") return null;
  return (
    <div role="status" className="border-b border-line bg-unknown-soft">
      <p className="mx-auto max-w-6xl px-4 py-2.5 text-sm text-unknown sm:px-6">{t("unavailable")}</p>
    </div>
  );
}
