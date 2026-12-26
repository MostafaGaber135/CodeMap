import { useRef, useState } from "react";
import type { Challenge } from "../../content";
import { saveChallengeCode } from "../../storage/actions";
import { useData, useIsClient } from "../../storage/store";

const SAVE_DELAY_MS = 400;

/** The learner's code for a challenge: starts from what was saved, and saves itself while typing. */
export function useChallengeCode(challenge: Challenge) {
  const savedCode = useData().challenges[challenge.id]?.code;
  const isClient = useIsClient();
  const [draft, setDraft] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // null until hydration: saved code only exists in the browser.
  const code = draft ?? (isClient ? (savedCode ?? challenge.starter) : null);

  function change(value: string) {
    setDraft(value);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveNow(value), SAVE_DELAY_MS);
  }

  function saveNow(value: string) {
    clearTimeout(saveTimer.current);
    saveChallengeCode(challenge.id, value);
    // From here the saved code is shown, so a change from another tab or device appears.
    setDraft(null);
  }

  function reset() {
    saveNow(challenge.starter);
  }

  return { code, change, saveNow, reset };
}
