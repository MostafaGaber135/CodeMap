"use client";

import { useLocale, useTranslations } from "next-intl";
import { plain, topics, type Level, type TopicId } from "../../content";

interface FieldProps<T> {
  id: string;
  value: T | null;
  onChange: (value: T | null) => void;
  /** Text of the first option, which means "no filter". */
  allLabel: string;
  className: string;
}

const LEVELS: Level[] = ["junior", "mid"];

export function TopicSelect({ id, value, onChange, allLabel, className }: FieldProps<TopicId>) {
  const locale = useLocale();
  return (
    <select id={id} value={value ?? ""} onChange={(e) => onChange((e.target.value || null) as TopicId | null)} className={className}>
      <option value="">{allLabel}</option>
      {topics.map((topic) => (
        <option key={topic.id} value={topic.id}>
          {plain(topic.title, locale)}
        </option>
      ))}
    </select>
  );
}

export function LevelSelect({ id, value, onChange, allLabel, className }: FieldProps<Level>) {
  const t = useTranslations("common.level");
  return (
    <select id={id} value={value ?? ""} onChange={(e) => onChange((e.target.value || null) as Level | null)} className={className}>
      <option value="">{allLabel}</option>
      {LEVELS.map((level) => (
        <option key={level} value={level}>
          {t(level)}
        </option>
      ))}
    </select>
  );
}
