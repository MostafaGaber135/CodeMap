import type { Page } from "@playwright/test";
import { auditPage, NO_INSETS, themesShareLayout, type Problem } from "./audit";
import { SAMPLE, type Size } from "./sizes";

export type Theme = "light" | "dark";

/** A problem, and every size it was found at. */
export interface Finding extends Problem {
  sizes: string[];
}

export async function resize(page: Page, { width, height }: { width: number; height: number }) {
  await page.setViewportSize({ width, height });
  // Two frames: one to lay out, one for what measures itself, such as the code editor.
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

/** The same two changes as the theme button makes. The second one is for what the browser draws itself. */
export async function setTheme(page: Page, theme: Theme) {
  await page.evaluate((theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, theme);
}

function collect() {
  const findings = new Map<string, Finding>();
  return {
    add(problem: Problem, { group, width, height }: Size) {
      const key = `${problem.rule} ${problem.element}`;
      const finding = findings.get(key) ?? { ...problem, sizes: [] };
      finding.sizes.push(`${group} ${width}x${height}`);
      findings.set(key, finding);
    },
    all: () => [...findings.values()],
  };
}

/**
 * Audits one page at every size without loading it again. Light and dark must have the same
 * layout, which is measured at a few sizes; so every size needs auditing in one theme only, and
 * half of them get each. `evenTheme` lets the other language take the other half.
 */
export async function auditSizes(page: Page, sizes: Size[], evenTheme: Theme): Promise<Finding[]> {
  const findings = collect();
  for (const size of sizes.filter((s) => SAMPLE.includes(s))) {
    await resize(page, size);
    if (!(await page.evaluate(themesShareLayout))) findings.add({ rule: "dark mode moves things", element: "page", detail: "" }, size);
  }
  for (const theme of ["light", "dark"] as const) {
    await setTheme(page, theme);
    for (const size of sizes.filter((_, i) => (i % 2 === 0) === (theme === evenTheme))) {
      await resize(page, size);
      for (const problem of await page.evaluate(auditPage, NO_INSETS)) findings.add(problem, size);
    }
  }
  return findings.all();
}

/** One line per problem, for the test report. */
export function describe(findings: Finding[]): string {
  return findings
    .map(({ rule, element, detail, sizes }) => `${rule}: ${element} (${detail}) at ${sizes.slice(0, 6).join(", ")}${sizes.length > 6 ? ` and ${sizes.length - 6} more` : ""}`)
    .join("\n");
}
