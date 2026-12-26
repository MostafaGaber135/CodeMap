"use client";

import { useTranslations } from "next-intl";
import { useAccount, type SyncStatus } from "../../account/account";

const DOT: Record<SyncStatus, string> = {
  saved: "bg-known",
  saving: "bg-muted",
  offline: "bg-js",
  "too-big": "bg-unknown",
  "newer-site": "bg-unknown",
};

/** Whether everything is in the account: saved, saving, or not reachable now. */
export function SyncLine() {
  const t = useTranslations("account.sync");
  const { sync } = useAccount();
  return (
    <p role="status" className="flex items-start gap-2.5 text-sm">
      {/* As tall as one line of the text, so the dot stays beside the first line. */}
      <span aria-hidden="true" className="flex h-[1lh] shrink-0 items-center">
        <span className={`size-2.5 rounded-full ${DOT[sync]}`} />
      </span>
      {t(sync)}
    </p>
  );
}
