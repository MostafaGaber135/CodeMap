"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { getTopic, itemHref, itemTitle, plain, topics, type Level, type TopicId } from "../../content";
import { Link, usePathname, useRouter } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { itemStatus } from "../../logic/progress";
import { search, type SearchFilters } from "../../logic/search";
import { useData, useIsClient } from "../../storage/store";
import { LineBadge } from "../ui/LineBadge";
import { StatusBadge } from "../ui/StatusBadge";
import { InlineText } from "../ui/RichText";

function readFilters(params: URLSearchParams): SearchFilters {
  const topic = params.get("topic");
  const level = params.get("level");
  return {
    query: (params.get("q") ?? "").slice(0, 200),
    topic: topics.some((t) => t.id === topic) ? (topic as TopicId) : null,
    level: level === "junior" || level === "mid" ? level : null,
    missed: params.get("missed") === "1",
  };
}

function toQuery(f: SearchFilters): string {
  const p = new URLSearchParams();
  if (f.query.trim()) p.set("q", f.query.trim());
  if (f.topic) p.set("topic", f.topic);
  if (f.level) p.set("level", f.level);
  if (f.missed) p.set("missed", "1");
  return p.toString();
}

/** Search with filters kept in the address, so back, forward and the language switch keep them. */
export function SearchView() {
  const t = useTranslations("search");
  const tc = useTranslations("common");
  const locale = useLocale();
  const text = useLocalized();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const data = useData();
  const isClient = useIsClient();
  const urlFilters = readFilters(new URLSearchParams(params.toString()));
  const [query, setQuery] = useState(urlFilters.query);
  const filters: SearchFilters = { ...urlFilters, query };
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const ids = { q: useId(), topic: useId(), level: useId(), missed: useId() };

  useEffect(() => () => clearTimeout(timer.current), []);

  function go(next: SearchFilters) {
    const q = toQuery(next);
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  }

  function onQuery(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go({ ...filters, query: value }), 250);
  }

  const hits = search(filters, data, locale);
  const filtered = !!(filters.topic || filters.level || filters.missed);
  const select = "mt-1 block min-h-11 w-full rounded-xl border border-line bg-surface px-3 focus:border-ink";

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-3xl font-bold sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 text-lg text-muted">{t("intro")}</p>

      <form role="search" className="mt-6" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor={ids.q} className="font-medium">
          {t("label")}
        </label>
        <input
          id={ids.q}
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={t("placeholder")}
          dir="auto"
          autoComplete="off"
          className="mt-2 block min-h-12 w-full rounded-xl border border-line bg-surface px-4 text-[1.05rem] focus:border-ink"
        />
        <fieldset className="mt-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <legend className="sr-only">{t("filtersLabel")}</legend>
          <div>
            <label htmlFor={ids.topic} className="text-sm font-medium text-muted">
              {t("topic")}
            </label>
            <select id={ids.topic} value={filters.topic ?? ""} onChange={(e) => go({ ...filters, topic: (e.target.value || null) as TopicId | null })} className={select}>
              <option value="">{t("allTopics")}</option>
              {topics.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {plain(tp.title, locale)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={ids.level} className="text-sm font-medium text-muted">
              {t("level")}
            </label>
            <select id={ids.level} value={filters.level ?? ""} onChange={(e) => go({ ...filters, level: (e.target.value || null) as Level | null })} className={select}>
              <option value="">{t("allLevels")}</option>
              <option value="junior">Junior</option>
              <option value="mid">Mid</option>
            </select>
          </div>
          <label htmlFor={ids.missed} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-line px-3.5 has-checked:border-unknown has-checked:bg-unknown-soft">
            <input id={ids.missed} type="checkbox" checked={filters.missed} onChange={(e) => go({ ...filters, missed: e.target.checked })} className="size-4 accent-[var(--unknown)]" />
            <span className="font-medium">{t("missed")}</span>
          </label>
        </fieldset>
      </form>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="font-semibold">
          {isClient || !filters.missed ? t("results", { count: hits.length }) : ""}
        </p>
        {filtered ? (
          <button type="button" onClick={() => go({ query, topic: null, level: null, missed: false })} className="text-sm font-medium text-muted underline underline-offset-4 hover:text-ink">
            {t("clear")}
          </button>
        ) : null}
      </div>

      {hits.length === 0 ? (
        <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3">{filters.missed && !filters.query && !filters.topic && !filters.level ? t("noMissed") : t("noResults")}</p>
      ) : (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {hits.map((hit) => {
            const topic = getTopic(hit.topic);
            const title = itemTitle(hit);
            return (
              <li key={`${hit.kind}:${hit.id}`}>
                <Link href={itemHref(hit)} className="group flex flex-col gap-1.5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
                      {topic ? <LineBadge track={topic.track} /> : null}
                      <span>{hit.kind === "question" ? tc("question") : tc("challenge")}</span>
                      <span aria-hidden="true">·</span>
                      <span>{topic ? <InlineText text={text(topic.title)} /> : null}</span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr">{tc(`level.${hit.level}`)}</span>
                    </span>
                    <span className="mt-1 block font-medium group-hover:underline group-hover:underline-offset-4">{title ? <InlineText text={text(title)} /> : null}</span>
                  </span>
                  {isClient ? <StatusBadge status={itemStatus(hit, data)} /> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
