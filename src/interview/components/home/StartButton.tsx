"use client";

import { useTranslations } from "next-intl";
import { itemHref } from "../../content";
import { Link } from "../../i18n/navigation";
import { hasAnyProgress, itemStatus, nextItem } from "../../logic/progress";
import { useData } from "../../storage/store";
import { buttonPrimary } from "../ui/styles";

/** The one main button: goes to the next step, and says so in words that match the progress. */
export function StartButton() {
  const t = useTranslations("home");
  const data = useData();
  const next = nextItem(data);

  let href = "/mock";
  let label = t("allDone");
  if (next) {
    href = itemHref(next);
    label = !hasAnyProgress(data) ? t("start") : itemStatus(next, data) === "new" ? t("continue") : t("review");
  }

  return (
    <Link href={href} className={`${buttonPrimary} px-7 text-[1.05rem]`}>
      {label}
      <svg viewBox="0 0 20 20" className="size-5 rtl:-scale-x-100" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 10h12M11 5l5 5-5 5" />
      </svg>
    </Link>
  );
}
