"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { hasAccounts, useAccount } from "../../account/account";
import { iconButton } from "../ui/styles";
import { AccountSummary } from "./AccountSummary";

/** The account behind a button in the header, from 1024 px. Smaller screens have it in their menu. */
export function AccountMenu() {
  const t = useTranslations("account");
  const { user } = useAccount();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPressOrFocus = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPressOrFocus);
    document.addEventListener("focusin", onPressOrFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPressOrFocus);
      document.removeEventListener("focusin", onPressOrFocus);
    };
  }, [open]);

  if (!hasAccounts) return null;
  return (
    <div ref={box} className="relative hidden lg:block">
      <button ref={button} type="button" aria-label={t("menu")} title={t("menu")} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)} className={`${iconButton} relative`}>
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="8.2" r="3.8" />
          <path d="M4.8 20c.6-3.6 3.5-5.6 7.2-5.6s6.6 2 7.2 5.6" />
        </svg>
        {user ? <span aria-hidden="true" className="absolute -top-0.5 -end-0.5 size-3 rounded-full border-2 border-bg bg-known" /> : null}
      </button>
      <div
        id={panelId}
        hidden={!open}
        // A link in the panel leads to another page.
        onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}
        className="absolute end-0 top-full z-30 mt-2 w-80 rounded-2xl border border-line bg-surface p-5 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.35)]"
      >
        <AccountSummary />
      </div>
    </div>
  );
}
