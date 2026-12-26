"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import type { SearchFilters } from "../../logic/search";
import { LevelSelect, TopicSelect } from "../ui/ContentFilterFields";
import { fieldDirection } from "../ui/field-direction";

const selectClass = { labelClassName: "text-sm font-medium text-muted", fieldClassName: "min-h-target bg-surface" };

interface Props {
  filters: SearchFilters;
  onChange: (change: Partial<SearchFilters>) => void;
}

export function SearchForm({ filters, onChange }: Props) {
  const t = useTranslations("search");
  const queryId = useId();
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
        onChange={(e) => onChange({ query: e.target.value })}
        placeholder={t("placeholder")}
        dir={fieldDirection(filters.query)}
        autoComplete="off"
        className="mt-2 block min-h-12 w-full text-ellipsis rounded-xl border border-line bg-surface px-4 text-[1.05rem] focus:border-ink"
      />
      <fieldset className="mt-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <legend className="sr-only">{t("filtersLabel")}</legend>
        <TopicSelect label={t("topic")} value={filters.topic} onChange={(topic) => onChange({ topic })} allLabel={t("allTopics")} {...selectClass} />
        <LevelSelect label={t("level")} value={filters.level} onChange={(level) => onChange({ level })} allLabel={t("allLevels")} {...selectClass} />
        <label htmlFor={missedId} className="inline-flex min-h-target cursor-pointer items-center gap-2.5 rounded-xl border border-line px-3.5 has-checked:border-unknown has-checked:bg-unknown-soft">
          <input id={missedId} type="checkbox" checked={filters.missed} onChange={(e) => onChange({ missed: e.target.checked })} className="size-4 accent-[var(--unknown)]" />
          <span className="font-medium">{t("missed")}</span>
        </label>
      </fieldset>
    </form>
  );
}
