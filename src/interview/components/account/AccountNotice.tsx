"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { dismissNotice, startAccount, useAccount } from "../../account/account";
import { iconButton } from "../ui/styles";

/** Starts the account, and says under the header what came of signing in, a lost session or deleting. */
export function AccountNotice() {
  const t = useTranslations("account");
  const tc = useTranslations("common");
  const { notice } = useAccount();
  useEffect(startAccount, []);
  const isGood = notice === "signed-in" || notice === "deleted";
  return (
    <div role="status" className={notice ? `border-b border-line ${isGood ? "bg-known-soft text-known" : "bg-surface-2"}` : undefined}>
      {notice ? (
        <div className="mx-auto flex max-w-page items-center justify-between gap-3 px-gutter py-1 text-sm">
          <p className="py-1.5">{t(`notice.${notice}`)}</p>
          <button type="button" onClick={dismissNotice} aria-label={tc("close")} className={`${iconButton} shrink-0 border-transparent text-current`}>
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  );
}
