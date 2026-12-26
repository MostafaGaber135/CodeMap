"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "../../i18n/navigation";
import { today } from "../../logic/days";
import { dueQuestionIds } from "../../logic/review";
import { useData } from "../../storage/store";
import { AccountMenu } from "../account/AccountMenu";
import { AccountSummary } from "../account/AccountSummary";
import { iconButton } from "../ui/styles";

const LINKS = [
  { href: "/", key: "map" },
  { href: "/review", key: "review" },
  { href: "/mock", key: "mock" },
  { href: "/notes", key: "notes" },
  { href: "/progress", key: "progress" },
] as const;

function isCurrent(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** One main link. `due` is a count shown beside it; 0 shows nothing. */
function NavLink({ href, label, current, due, inMenu }: { href: string; label: string; current: boolean; due: number; inMenu: boolean }) {
  const t = useTranslations("nav");
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={
        inMenu
          ? "flex min-h-12 items-center justify-between gap-3 rounded-lg px-3 font-medium hover:bg-surface-2 aria-[current=page]:bg-surface-2"
          : "inline-flex min-h-target items-center rounded-lg px-2.5 text-[0.95rem] font-medium hover:bg-surface-2 aria-[current=page]:bg-surface-2 xl:px-3"
      }
    >
      {label}
      {due > 0 ? (
        <span
          className={`inline-flex min-w-6 items-center justify-center rounded-full bg-unknown px-1.5 text-xs font-semibold leading-6 text-surface ${inMenu ? "" : "ms-1.5"}`}
        >
          <span aria-hidden="true">{due}</span>
          <span className="sr-only">{t("dueBadge", { count: due })}</span>
        </span>
      ) : null}
    </Link>
  );
}

/** Main links inline from 1024 px; on smaller screens a menu button opens them below the header. */
export function HeaderNav({ children }: { children: React.ReactNode }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const data = useData();
  const due = dueQuestionIds(data, today()).length;
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close the menu after navigating (derived: a new path means a closed menu).
  if (open && openedAt !== pathname) setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const links = (inMenu: boolean) =>
    LINKS.map(({ href, key }) => (
      <NavLink key={href} href={href} label={t(key)} current={isCurrent(pathname, href)} due={key === "review" ? due : 0} inMenu={inMenu} />
    ));

  return (
    <>
      <nav aria-label={t("label")} className="hidden flex-wrap items-center justify-end gap-0.5 lg:flex">
        {links(false)}
      </nav>
      <div className="flex items-center gap-[clamp(4px,1.5vw,8px)]">
        <Link
          href="/search"
          aria-label={t("search")}
          title={t("search")}
          aria-current={isCurrent(pathname, "/search") ? "page" : undefined}
          className={`${iconButton} aria-[current=page]:bg-surface-2`}
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
        </Link>
        {children}
        <AccountMenu />
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => {
            setOpenedAt(pathname);
            setOpen((o) => !o);
          }}
          className={`${iconButton} relative lg:hidden`}
        >
          <span className="sr-only">{t("menu")}</span>
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          {due > 0 && !open ? <span aria-hidden="true" className="absolute -top-0.5 -end-0.5 size-3 rounded-full border-2 border-bg bg-unknown" /> : null}
        </button>
      </div>
      <nav
        id={menuId}
        aria-label={t("label")}
        hidden={!open}
        className="absolute inset-x-0 top-full z-30 border-b border-line bg-bg px-gutter pb-4 pt-2 shadow-[0_12px_24px_-16px_rgb(0_0_0/0.35)] lg:hidden"
      >
        <div className="mx-auto grid max-w-page gap-1">
          {links(true)}
          <AccountSummary className="mt-2 border-t border-line px-3 pt-4" />
        </div>
      </nav>
    </>
  );
}
