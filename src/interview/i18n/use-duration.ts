import { useTranslations } from "next-intl";

type Place = "alone" | "afterIn";

/**
 * "3 minutes and 20 seconds" / "3 دقائق و20 ثانية", with the right plural forms. Arabic also has
 * another form for two when "في" (in) comes before it: "دقيقتان", but "في دقيقتين".
 */
export function useDuration(place: Place = "alone"): (seconds: number) => string {
  const t = useTranslations("duration");
  const minutesKey = place === "afterIn" ? "afterIn.minutes" : "minutes";
  const secondsKey = place === "afterIn" ? "afterIn.seconds" : "seconds";
  return (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    if (m === 0) return t(secondsKey, { count: s });
    if (s === 0) return t(minutesKey, { count: m });
    return t("both", { minutes: t(minutesKey, { count: m }), seconds: t(secondsKey, { count: s }) });
  };
}
