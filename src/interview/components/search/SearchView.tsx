"use client";

import { useLocale, useTranslations } from "next-intl";
import { search } from "../../logic/search";
import { useData, useIsClient } from "../../storage/store";
import { PageColumn, PageTitle } from "../ui/Page";
import { linkQuiet } from "../ui/styles";
import { SearchForm } from "./SearchForm";
import { SearchResults } from "./SearchResults";
import { useSearchFilters } from "./use-search-filters";

/** Search with filters kept in the address, so back, forward and the language switch keep them. */
export function SearchView() {
  const t = useTranslations("search");
  const locale = useLocale();
  const data = useData();
  const isClient = useIsClient();
  const { filters, changeFilters, stopWriting } = useSearchFilters();

  const hits = search(filters, data, locale);
  const filtered = !!(filters.topic || filters.level || filters.missed);
  const onlyMissed = filters.missed && !filters.query && !filters.topic && !filters.level;

  return (
    <PageColumn>
      <PageTitle>{t("title")}</PageTitle>
      <p className="mt-3 text-lg text-muted">{t("intro")}</p>

      <SearchForm filters={filters} onChange={changeFilters} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="font-semibold">
          {isClient || !filters.missed ? t("results", { count: hits.length }) : ""}
        </p>
        {filtered ? (
          <button
            type="button"
            onClick={() => changeFilters({ topic: null, level: null, missed: false })}
            className={`${linkQuiet} text-sm font-medium`}
          >
            {t("clear")}
          </button>
        ) : null}
      </div>

      {hits.length === 0 ? (
        <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3">{onlyMissed ? t("noMissed") : t("noResults")}</p>
      ) : (
        <SearchResults hits={hits} onOpen={stopWriting} />
      )}
    </PageColumn>
  );
}
