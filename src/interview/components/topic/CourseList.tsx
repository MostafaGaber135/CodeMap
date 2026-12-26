import { useLocale, useTranslations } from "next-intl";
import { coursesFor, trackName, type TrackId } from "../../content";
import { CourseLinks } from "../ui/CourseLinks";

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
      <CourseLinks courses={list} />
    </section>
  );
}
