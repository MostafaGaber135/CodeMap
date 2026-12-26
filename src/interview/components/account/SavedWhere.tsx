"use client";

import { useTranslations } from "next-intl";
import { useAccount } from "../../account/account";

/** Where the learner's progress is: this browser, and the account when there is one. */
export function SavedWhere() {
  const t = useTranslations("footer");
  return t(useAccount().user ? "noteSignedIn" : "note");
}
