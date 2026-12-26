import { useTranslations } from "next-intl";
import { getTopic, type TopicId } from "../../content";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { LineBadge } from "./LineBadge";
import { InlineText } from "./RichText";
import { linkText } from "./styles";

/** "JavaScript › Closures" above a question or challenge. */
export function StationTrail({ topicId }: { topicId: TopicId }) {
  const t = useTranslations("common");
  const text = useLocalized();
  const topic = getTopic(topicId);
  return (
    <nav aria-label={t("trailLabel")} className="flex flex-wrap items-center gap-2 text-sm">
      <LineBadge track={topic.track} />
      <Link href={`/topics/${topic.id}`} className={`${linkText} font-medium text-muted hover:text-ink`}>
        <span>
          <InlineText text={text(topic.title)} />
        </span>
      </Link>
    </nav>
  );
}
