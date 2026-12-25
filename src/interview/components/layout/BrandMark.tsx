/** Two lines meeting at a station: the same language as the topic map. Not an emoji. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M27 9H13a4 4 0 0 0-4 4v14" fill="none" stroke="var(--js)" strokeWidth="4" strokeLinecap="round" />
      <path d="M27 21h-9" fill="none" stroke="var(--react)" strokeWidth="4" strokeLinecap="round" />
      <path d="M13 9v6a6 6 0 0 0 6 6" fill="none" stroke="var(--react)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="13" cy="9" r="4.2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2.4" />
    </svg>
  );
}
