import { useTranslations } from "next-intl";
import type { ItemStatus } from "../../logic/progress";

const STATUS_STYLE: Record<ItemStatus, string> = {
  new: "border-line text-muted",
  review: "border-transparent bg-unknown-soft text-unknown",
  done: "border-transparent bg-known-soft text-known",
};

export function StatusBadge({ status }: { status: ItemStatus }) {
  const t = useTranslations("topic.status");
  return (
    <span className={`inline-flex shrink-0 items-center self-start rounded-full border px-2.5 py-0.5 text-sm font-medium ${STATUS_STYLE[status]}`}>
      {t(status)}
    </span>
  );
}
