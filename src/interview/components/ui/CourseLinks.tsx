import { useTranslations } from "next-intl";
import type { Course } from "../../content";

/** Courses on YouTube, one row each: title, author, length and language. */
export function CourseLinks({ courses }: { courses: Course[] }) {
  const t = useTranslations("topic");
  return (
    <ul className="mt-4 divide-y divide-line border-y border-line">
      {courses.map((c) => (
        <li key={c.url}>
          <a href={c.url} target="_blank" rel="noopener noreferrer" className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3.5">
            <span className="min-w-0">
              {/* The title reads in its own direction, but starts where the row starts. */}
              <span className="block font-medium group-hover:underline group-hover:underline-offset-4">
                <bdi>{c.title}</bdi>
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
  );
}
