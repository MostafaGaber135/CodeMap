import { useEffect, useRef, useState } from "react";
import { clearNote, setNote } from "../../storage/actions";
import { useData } from "../../storage/store";

type SaveState = "idle" | "saving" | "saved" | "failed" | "cleared";

const SAVE_DELAY_MS = 600;

export interface Note {
  text: string;
  /** Whether a note is stored, whatever is being typed. */
  hasSavedText: boolean;
  saveState: SaveState;
  canUndo: boolean;
  change: (text: string) => void;
  clear: () => void;
  undo: () => void;
}

/** One note, saved by itself a moment after typing stops, that can be cleared with undo. */
export function useNote(key: string): Note {
  const saved = useData().notes[key]?.text ?? "";
  const [draft, setDraft] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [undoText, setUndoText] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Typed but not saved yet. */
  const pending = useRef<string | null>(null);
  const text = draft ?? saved;

  function save(value: string) {
    pending.current = null;
    setSaveState(setNote(key, value) ? "saved" : "failed");
    // From here the saved note is shown, so a change from another tab or device appears.
    setDraft(null);
  }

  function change(value: string) {
    setDraft(value);
    setUndoText(null);
    setSaveState("saving");
    pending.current = value;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save(value), SAVE_DELAY_MS);
  }

  function clear() {
    clearTimeout(timer.current);
    pending.current = null;
    const previous = clearNote(key);
    setDraft(null);
    setUndoText(previous || text);
    setSaveState("cleared");
  }

  function undo() {
    if (undoText === null) return;
    setUndoText(null);
    save(undoText);
  }

  // Never lose the last keystrokes: save on leaving the page or the component.
  useEffect(() => {
    const flush = () => {
      if (pending.current === null) return;
      clearTimeout(timer.current);
      setNote(key, pending.current);
      pending.current = null;
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [key]);

  return { text, hasSavedText: saved !== "", saveState, canUndo: saveState === "cleared" && !!undoText, change, clear, undo };
}
