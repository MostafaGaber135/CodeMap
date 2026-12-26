"use client";

import { useTranslations } from "next-intl";
import { AccountSection } from "../account/AccountSection";
import { PageColumn, PageTitle } from "../ui/Page";
import { DataTransfer } from "./DataTransfer";
import { PastInterviews } from "./PastInterviews";
import { StationProgress } from "./StationProgress";
import { TopicsToImprove } from "./TopicsToImprove";

/** "My progress": stations, weak topics, past interviews, and the learner's data. */
export function ProgressView() {
  const t = useTranslations("progress");
  return (
    <PageColumn>
      <PageTitle>{t("title")}</PageTitle>
      <p className="mt-3 text-lg text-muted">{t("intro")}</p>
      <StationProgress />
      <TopicsToImprove />
      <PastInterviews />
      {/* The help and privacy pages link here, also when the site has no accounts. */}
      <div id="account" className="scroll-mt-6">
        <AccountSection />
      </div>
      <DataTransfer />
    </PageColumn>
  );
}
