import { useLocale, useTranslations } from "next-intl";
import { coursesFor, trackName, type TrackId } from "../../content";

/** Free courses for the station's technology, the learner's language first. */
export function CourseList({ track }: { track: TrackId }) {
  const t = useTranslations("topic");
  const locale = useLocale();
  const list = [...coursesFor(track)].sort((a, b) => Number(b.language === locale) - Number(a.language === locale));
  if (list.length === 0) return null;
  return (
    <section aria-labelledby="courses-title" className="mt-14 border-t border-line pt-8">
      <h2 id="courses-title" className="text-lg font-semibold">
        {t("studyTitle")}
      </h2>
      <p className="mt-1 text-muted">{t("studyIntro", { track: trackName(track) })}</p>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {list.map((c) => (
          <li key={c.url}>
            <a href={c.url} target="_blank" rel="noopener noreferrer" className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3.5">
              <span className="min-w-0">
                <span dir="auto" className="block font-medium group-hover:underline group-hover:underline-offset-4">
                  {c.title}
                </span>
                <span className="block text-sm text-muted">
                  <span dir="ltr">{t("studyBy", { instructor: c.instructor })}</span> · {t("studyVideos", { count: c.videos })} · YouTube
                </span>
              </span>
              <span className="shrink-0 rounded-full border border-line px-2.5 py-0.5 text-sm">
                {t(`studyLanguage.${c.language}`)}
                <span className="sr-only"> {t("studyOpens")}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
