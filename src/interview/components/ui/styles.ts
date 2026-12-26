/** Action styles, shared so every page looks the same. All have room for a finger: 44 px. */
export const buttonPrimary =
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-accent px-6 font-semibold text-accent-ink transition-transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60";
export const buttonSecondary =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border-2 border-ink px-6 font-semibold hover:bg-surface-2";
/** For an action that deletes something. */
export const buttonDanger =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-unknown px-6 font-semibold text-surface hover:opacity-90 disabled:opacity-60";
export const linkSecondary =
  "inline-flex min-h-target items-center font-medium underline decoration-line decoration-2 underline-offset-[6px] hover:decoration-ink";
/** An action that should not draw attention, such as reset, skip or clear. */
export const linkQuiet = "inline-flex min-h-target min-w-target items-center text-muted underline underline-offset-4 hover:text-ink";
/** A link among text. The faint underline shows it is one without a pointer to hover with. */
export const linkText = "inline-flex min-h-target items-center underline decoration-line underline-offset-4 hover:decoration-ink";
export const iconButton = "inline-flex size-target shrink-0 items-center justify-center rounded-full border border-line hover:bg-surface-2";
