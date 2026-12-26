"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import type { SearchFilters } from "../../logic/search";
import { LevelSelect, TopicSelect } from "../ui/ContentFilterFields";
import { fieldDirection } from "../ui/field-direction";

const selectClass = "mt-1 block min-h-target w-full text-ellipsis rounded-xl border border-line bg-surface px-3 focus:border-ink";

interface Props {
  filters: SearchFilters;
  onQueryChange: (query: string) => void;
  onFilterChange: (change: Partial<Omit<SearchFilters, "query">>) => void;
}

export function SearchForm({ filters, onQueryChange, onFilterChange }: Props) {
  const t = useTranslations("search");
  const queryId = useId();
  const topicId = useId();
  const levelId = useId();
  const missedId = useId();
  return (
    <form role="search" className="mt-6" onSubmit={(e) => e.preventDefault()}>
      <label htmlFor={queryId} className="font-medium">
        {t("label")}
      </label>
      <input
        id={queryId}
        type="search"
        value={filters.query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder={t("placeholder")}
        dir={fieldDirection(filters.query)}
        autoComplete="off"
        className="mt-2 block min-h-12 w-full text-ellipsis rounded-xl border border-line bg-surface px-4 text-[1.05rem] focus:border-ink"
      />
      <fieldset className="mt-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <legend className="sr-only">{t("filtersLabel")}</legend>
        <div>
          <label htmlFor={topicId} className="text-sm font-medium text-muted">
            {t("topic")}
          </label>
          <TopicSelect id={topicId} value={filters.topic} onChange={(topic) => onFilterChange({ topic })} allLabel={t("allTopics")} className={selectClass} />
        </div>
        <div>
          <label htmlFor={levelId} className="text-sm font-medium text-muted">
            {t("level")}
          </label>
          <LevelSelect id={levelId} value={filters.level} onChange={(level) => onFilterChange({ level })} allLabel={t("allLevels")} className={selectClass} />
        </div>
        <label htmlFor={missedId} className="inline-flex min-h-target cursor-pointer items-center gap-2.5 rounded-xl border border-line px-3.5 has-checked:border-unknown has-checked:bg-unknown-soft">
          <input id={missedId} type="checkbox" checked={filters.missed} onChange={(e) => onFilterChange({ missed: e.target.checked })} className="size-4 accent-[var(--unknown)]" />
          <span className="font-medium">{t("missed")}</span>
        </label>
      </fieldset>
    </form>
  );
}
