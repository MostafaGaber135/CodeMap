import type { Topic } from "../../content";
import { useLocalized } from "../../i18n/use-localized";
import { LineBadge } from "./LineBadge";
import { InlineText } from "./RichText";

/**
 * A topic in a list: its badge with the title beside it, or below it where a title would need
 * many short lines there. Takes the free room of its row, so all rows of a list look the same.
 */
export function TopicName({ topic, className = "" }: { topic: Topic; className?: string }) {
  const text = useLocalized();
  return (
    <span className={`@container min-w-0 grow basis-[16em] ${className}`}>
      <span className="flex flex-col items-start gap-x-3 gap-y-1 @min-[17rem]:flex-row @min-[17rem]:items-center">
        <LineBadge track={topic.track} />
        <span>
          <InlineText text={text(topic.title)} />
        </span>
      </span>
    </span>
  );
}
