import { useTranslations } from "next-intl";

/** "3 minutes and 20 seconds" / "3 دقائق و20 ثانية", with the right plural forms. */
export function useDuration(): (seconds: number) => string {
  const t = useTranslations("duration");
  return (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    if (m === 0) return t("seconds", { count: s });
    if (s === 0) return t("minutes", { count: m });
    return t("both", { minutes: t("minutes", { count: m }), seconds: t("seconds", { count: s }) });
  };
}
