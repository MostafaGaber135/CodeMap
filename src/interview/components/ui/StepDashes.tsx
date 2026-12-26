interface Props {
  total: number;
  /** The current step, from 0. */
  index: number;
  currentColor: string;
}

/** How far a session is: one dash per question. However many there are, they share one line. */
export function StepDashes({ total, index, currentColor }: Props) {
  return (
    <div className="mt-2 flex" style={{ gap: `min(0.375rem, ${25 / total}%)` }} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1.5 w-8 rounded-full ${i < index ? "bg-ink" : i === index ? currentColor : "bg-line"}`} />
      ))}
    </div>
  );
}
