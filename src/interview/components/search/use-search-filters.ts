import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { SearchFilters } from "../../logic/search";
import { readSearchParams, writeSearchParams } from "../../logic/search-url";

const TYPING_DELAY_MS = 250;

/**
 * The search filters, kept in the address too, so back, forward, links and the language switch keep
 * them. The state here comes first and the address follows: it changes a moment later, and a
 * second change made before that must not start from old values.
 */
export function useSearchFilters() {
  const address = useSearchParams().toString();
  const [filters, setFilters] = useState(() => readSearchParams(new URLSearchParams(address)));
  const [typing, setTyping] = useState(false);
  const [seen, setSeen] = useState(address);
  /** Addresses written here that the router has not reported back yet, oldest first. */
  const [written, setWritten] = useState<string[]>([]);

  if (address !== seen) {
    setSeen(address);
    setWritten(written.slice(written.indexOf(address) + 1));
    if (!written.includes(address)) {
      // Someone else changed it: back, forward or a link.
      setWritten([]);
      setFilters(readSearchParams(new URLSearchParams(address)));
    }
  }

  const wanted = writeSearchParams(filters);
  const latest = written.at(-1) ?? address;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    if (wanted === latest) return;
    timer.current = setTimeout(
      () => {
        setWritten((before) => [...before, wanted]);
        window.history.replaceState(null, "", window.location.pathname + (wanted && `?${wanted}`));
      },
      typing ? TYPING_DELAY_MS : 0
    );
    return () => clearTimeout(timer.current);
  }, [wanted, latest, typing]);

  return {
    filters,
    changeFilters(change: Partial<SearchFilters>) {
      setTyping("query" in change);
      setFilters((before) => ({ ...before, ...change }));
    },
    /** For the moment a result is opened: a late change of the address would cancel the page that is opening. */
    stopWriting: () => clearTimeout(timer.current),
  };
}
