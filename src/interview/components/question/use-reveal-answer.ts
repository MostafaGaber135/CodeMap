import { useRef, useState } from "react";

/** "Show answer": reveals it and moves focus to its heading, for keyboard and screen reader users. */
export function useRevealAnswer() {
  const [revealed, setRevealed] = useState(false);
  const answerHeading = useRef<HTMLHeadingElement>(null);

  function reveal() {
    setRevealed(true);
    // The heading can only take focus once it is on the page.
    requestAnimationFrame(() => answerHeading.current?.focus());
  }

  return { revealed, reveal, answerHeading };
}
