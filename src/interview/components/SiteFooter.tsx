import Link from "next/link";
import { getDictionary } from "../i18n";

export function SiteFooter() {
  const t = getDictionary();
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-6 text-sm text-muted sm:px-6">
        <p>{t.footer.note}</p>
        {/* The old site has its own root layout, so Next.js does a full page load here. */}
        <Link href="/" className="underline decoration-line underline-offset-4 hover:text-ink">
          {t.footer.oldSite}
        </Link>
      </div>
    </footer>
  );
}
