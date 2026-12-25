import Link from "next/link";
import { basePath, getDictionary } from "../i18n";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  const t = getDictionary();
  const base = basePath();
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href={base} className="flex items-center gap-2.5 rounded-md">
          <BrandMark className="size-8 shrink-0" />
          <span className="flex flex-col leading-tight">
            <span dir="ltr" className="text-[1.05rem] font-semibold tracking-tight">
              CodeMap
            </span>
            <span className="hidden text-xs text-muted sm:block">{t.brandTagline}</span>
          </span>
        </Link>
        <nav aria-label={t.nav.label} className="ms-auto flex items-center gap-1 sm:gap-2">
          <Link href={`${base}#map`} className="rounded-lg px-2.5 py-2 text-[0.95rem] font-medium hover:bg-surface-2 sm:px-3">
            {t.nav.map}
          </Link>
          <Link href={`${base}/mock`} className="rounded-lg px-2.5 py-2 text-[0.95rem] font-medium hover:bg-surface-2 sm:px-3">
            {t.nav.mock}
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
