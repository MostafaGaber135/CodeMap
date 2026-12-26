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
      <div className="mx-auto max-w-page px-gutter py-2.5 text-sm text-unknown">
        <p>{t("unavailable")}</p>
      </div>
    </div>
  );
}
