"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { isExpired } from "../../logic/mock";
import { finishMock } from "../../storage/actions";
import type { MockRecord } from "../../storage/schema";
import { dataStore, useData, useIsClient } from "../../storage/store";
import { PageColumn, PageTitle } from "../ui/Page";
import { MockRun } from "./MockRun";
import { MockSetup } from "./MockSetup";
import { MockSummary, type TimeUp } from "./MockSummary";

/** The mock interview page: set up, run (saved, so leaving and coming back keeps it), summary. */
export function MockInterview() {
  const t = useTranslations("mock");
  const isClient = useIsClient();
  const { mockSession } = useData();
  const [finished, setFinished] = useState<{ result: MockRecord; timeUp: TimeUp } | null>(null);
  const [checkedAway, setCheckedAway] = useState(false);

  // Came back after the time ran out: finish it now and show the result.
  useEffect(() => {
    if (!isClient || checkedAway) return;
    const saved = dataStore.getSnapshot().mockSession;
    const result = saved && isExpired(saved, new Date()) ? finishMock() : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time check of saved state after hydration
    setCheckedAway(true);
    if (result) setFinished({ result, timeUp: "away" });
  }, [isClient, checkedAway]);

  if (!isClient || !checkedAway) {
    return (
      <PageColumn>
        <PageTitle>{t("title")}</PageTitle>
      </PageColumn>
    );
  }
  if (mockSession) {
    return <MockRun session={mockSession} onFinish={(result, timeUp) => setFinished({ result, timeUp })} />;
  }
  if (finished) return <MockSummary result={finished.result} timeUp={finished.timeUp} onAgain={() => setFinished(null)} />;
  return <MockSetup />;
}
