"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "../../i18n/navigation";
import { search, type SearchFilters } from "../../logic/search";
import { readSearchParams, writeSearchParams } from "../../logic/search-url";
import { useData, useIsClient } from "../../storage/store";
import { PageColumn, PageTitle } from "../ui/Page";
import { linkQuiet } from "../ui/styles";
import { SearchForm } from "./SearchForm";
import { SearchResults } from "./SearchResults";

const TYPING_DELAY_MS = 250;

/** Search with filters kept in the address, so back, forward and the language switch keep them. */
export function SearchView() {
  const t = useTranslations("search");
  const locale = useLocale();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const data = useData();
  const isClient = useIsClient();
  const urlFilters = readSearchParams(new URLSearchParams(params.toString()));
  // The query is also local state, so typing shows at once and the address follows a moment later.
  const [query, setQuery] = useState(urlFilters.query);
  const filters: SearchFilters = { ...urlFilters, query };
  const typingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(typingTimer.current), []);

  function apply(next: SearchFilters) {
    const queryString = writeSearchParams(next);
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  }

  function changeQuery(value: string) {
    setQuery(value);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => apply({ ...filters, query: value }), TYPING_DELAY_MS);
  }

  const hits = search(filters, data, locale);
  const filtered = !!(filters.topic || filters.level || filters.missed);
  const onlyMissed = filters.missed && !filters.query && !filters.topic && !filters.level;

  return (
    <PageColumn>
      <PageTitle>{t("title")}</PageTitle>
      <p className="mt-3 text-lg text-muted">{t("intro")}</p>

      <SearchForm filters={filters} onQueryChange={changeQuery} onFilterChange={(change) => apply({ ...filters, ...change })} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="font-semibold">
          {isClient || !filters.missed ? t("results", { count: hits.length }) : ""}
        </p>
        {filtered ? (
          <button
            type="button"
            onClick={() => apply({ query, topic: null, level: null, missed: false })}
            className={`${linkQuiet} text-sm font-medium`}
          >
            {t("clear")}
          </button>
        ) : null}
      </div>

      {hits.length === 0 ? (
        <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3">{onlyMissed ? t("noMissed") : t("noResults")}</p>
      ) : (
        // An address update that comes after the tap would cancel the page that is opening.
        <SearchResults hits={hits} onOpen={() => clearTimeout(typingTimer.current)} />
      )}
    </PageColumn>
  );
}
