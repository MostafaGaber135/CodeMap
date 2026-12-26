import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { Link } from "../../i18n/navigation";
import { BrandMark } from "./BrandMark";
import { HeaderNav } from "./HeaderNav";
import { LocaleSwitch } from "./LocaleSwitch";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  const t = useTranslations("common");
  return (
    <header className="relative border-b border-line pt-(--safe-top)">
      <div className="mx-auto flex min-h-16 max-w-page flex-wrap items-center justify-end gap-x-2 gap-y-1 px-gutter py-1 sm:gap-x-3">
        <div className="min-w-0 flex-1 basis-target">
          {/* When the buttons leave no room for the name, it wraps below the mark, out of sight. */}
          <Link href="/" aria-label="CodeMap" className="flex h-[max(44px,2.25rem)] w-fit max-w-full flex-wrap gap-x-2.5 overflow-hidden rounded-md">
            <BrandMark className="h-full w-8" />
            <span aria-hidden="true" className="flex h-full flex-col justify-center leading-tight">
              <span dir="ltr" className="text-[1.05rem] font-semibold tracking-tight">
                CodeMap
              </span>
              <span className="hidden text-xs text-muted xl:block">{t("brandTagline")}</span>
            </span>
          </Link>
        </div>
        <HeaderNav>
          <Suspense fallback={<LocaleSwitch keepQuery={false} />}>
            <LocaleSwitch keepQuery />
          </Suspense>
          <ThemeToggle />
        </HeaderNav>
      </div>
    </header>
  );
}
