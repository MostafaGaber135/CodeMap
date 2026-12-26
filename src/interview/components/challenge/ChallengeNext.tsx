import { useLocale, useTranslations } from "next-intl";
import { getTopic, itemHref, plain, type Challenge } from "../../content";
import { Link } from "../../i18n/navigation";
import { useLocalized } from "../../i18n/use-localized";
import { nextStepAfter } from "../../logic/progress";
import { useData } from "../../storage/store";
import { InlineText } from "../ui/RichText";
import { buttonPrimary, linkSecondary } from "../ui/styles";

/** Where to go from here, once every test has passed. */
export function ChallengeNext({ challenge }: { challenge: Challenge }) {
  const t = useTranslations("challenge");
  const tc = useTranslations("common");
  const locale = useLocale();
  const text = useLocalized();
  const next = nextStepAfter({ kind: "challenge", id: challenge.id }, useData());

  return (
    <div className="mt-3 rounded-xl bg-known-soft px-4 pb-2 pt-3">
      {next ? (
        <>
          <p className="text-sm text-muted">
            {next.topic === challenge.topic ? t("nextHere") : t("nextStation", { topic: plain(getTopic(next.topic).title, locale) })} · {tc(next.kind)}
          </p>
          <p className="mt-0.5 font-semibold">
            <InlineText text={text(next.title)} />
          </p>
        </>
      ) : (
        <p>{t("nothingLeft")}</p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
        <Link href={next ? itemHref(next) : "/mock"} className={buttonPrimary}>
          {next ? t("next") : t("tryMock")}
        </Link>
        <Link href="/#map" className={linkSecondary}>
          {t("toMap")}
        </Link>
      </div>
    </div>
  );
}
