"use client";

import { useLocale, useTranslations } from "next-intl";
import { plain, topics, tracks, type Level, type TopicId } from "../../content";
import { Select } from "./Select";

interface FieldProps<T> {
  label: string;
  value: T | null;
  onChange: (value: T | null) => void;
  /** Text of the first option, which means "no filter". */
  allLabel: string;
  labelClassName: string;
  fieldClassName: string;
}

const LEVELS: Level[] = ["junior", "mid"];

export function TopicSelect({ value, onChange, allLabel, ...field }: FieldProps<TopicId>) {
  const locale = useLocale();
  const groups = tracks.map((track) => ({
    label: track.name,
    options: topics.filter((topic) => topic.track === track.id).map((topic) => ({ value: topic.id, label: plain(topic.title, locale) })),
  }));
  return <Select {...field} value={value ?? ""} onChange={(v) => onChange((v || null) as TopicId | null)} groups={[{ options: [{ value: "", label: allLabel }] }, ...groups]} />;
}

export function LevelSelect({ value, onChange, allLabel, ...field }: FieldProps<Level>) {
  const t = useTranslations("common.level");
  const levels = LEVELS.map((level) => ({ value: level, label: t(level) }));
  return <Select {...field} value={value ?? ""} onChange={(v) => onChange((v || null) as Level | null)} groups={[{ options: [{ value: "", label: allLabel }, ...levels] }]} />;
}
