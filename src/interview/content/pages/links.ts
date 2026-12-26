import type { InfoLink } from "../types";

/** Where readers report mistakes and ask questions: the public issues of this repository. */
export const githubIssues: InfoLink = {
  label: { ar: "افتح issue على GitHub", en: "Open an issue on GitHub" },
  href: "https://github.com/MostafaGaber135/CodeMap/issues",
};

export const account: InfoLink = { label: { ar: "الحساب في صفحة «تقدّمي»", en: "The account on “My progress”" }, href: "/progress#account" };
export const exportData: InfoLink = {
  label: { ar: "صدّر بياناتي", en: "Export my data" },
  href: "/progress#data",
};
