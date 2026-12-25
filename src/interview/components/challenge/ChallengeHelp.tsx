"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { LocalizedText } from "../../content";
import { useLocalized } from "../../i18n/use-localized";
import { RichText } from "../ui/RichText";
import { linkSecondary } from "../ui/styles";

/** The hint first, and only then the solution. */
export function ChallengeHelp({ hint, solution }: { hint: LocalizedText; solution: React.ReactNode }) {
  const t = useTranslations("challenge");
  const text = useLocalized();
  const [shown, setShown] = useState<"none" | "hint" | "solution">("none");
  const solutionShown = shown === "solution";

  return (
    <section aria-labelledby="help-title" className="rounded-2xl border border-dashed border-line p-4 sm:p-5">
      <h2 id="help-title" className="font-semibold">
        {t("stuckTitle")}
      </h2>
      {shown === "none" ? (
        <button type="button" onClick={() => setShown("hint")} className={`${linkSecondary} mt-2`}>
          {t("showHint")}
        </button>
      ) : (
        <div className="mt-3">
          <h3 className="text-sm font-semibold text-muted">{t("hintTitle")}</h3>
          <RichText text={text(hint)} className="mt-1" />
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" onClick={() => setShown(solutionShown ? "hint" : "solution")} aria-expanded={solutionShown} className={linkSecondary}>
              {solutionShown ? t("hideSolution") : t("showSolution")}
            </button>
            {!solutionShown ? <span className="text-sm text-muted">{t("solutionAfterHint")}</span> : null}
          </div>
        </div>
      )}
      <div hidden={!solutionShown} className="mt-4">
        <h3 className="mb-2 text-sm font-semibold text-muted">{t("solutionTitle")}</h3>
        {solution}
      </div>
    </section>
  );
}
