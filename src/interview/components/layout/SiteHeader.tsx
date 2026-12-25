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
    <header className="relative border-b border-line">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-md">
          <BrandMark className="size-8 shrink-0" />
          <span className="flex flex-col leading-tight">
            <span dir="ltr" className="text-[1.05rem] font-semibold tracking-tight">
              CodeMap
            </span>
            <span className="hidden text-xs text-muted xl:block">{t("brandTagline")}</span>
          </span>
        </Link>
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
