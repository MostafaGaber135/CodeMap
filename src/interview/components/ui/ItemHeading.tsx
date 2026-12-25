import { useTranslations } from "next-intl";
import type { ItemRef, Level, LocalizedText, TopicId } from "../../content";
import { useLocalized } from "../../i18n/use-localized";
import { InlineText } from "./RichText";
import { StationTrail } from "./StationTrail";

interface Props {
  kind: ItemRef["kind"];
  topic: TopicId;
  level: Level;
  title: LocalizedText;
}

/** The top of a question or challenge page: its station, its kind and level, and its title. */
export function ItemHeading({ kind, topic, level, title }: Props) {
  const t = useTranslations();
  const text = useLocalized();
  return (
    <>
      <StationTrail topicId={topic} />
      <p className="mt-6 text-sm font-medium text-muted">
        {t(`${kind}.eyebrow`)} · <span dir="ltr">{t(`common.level.${level}`)}</span>
      </p>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
        <InlineText text={text(title)} />
      </h1>
    </>
  );
}
