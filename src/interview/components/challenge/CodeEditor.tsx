"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { bracketMatching, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { drawSelection, EditorView, highlightActiveLine, keymap, lineNumbers } from "@codemirror/view";
import { codeHighlighter } from "../../code/highlight";

interface Props {
  initialValue: string;
  /** Changing this key replaces the editor content with initialValue (used by "reset"). */
  resetKey: number;
  label: string;
  onChange: (value: string) => void;
  onRun: () => void;
}

const theme = EditorView.theme({
  "&": {
    backgroundColor: "var(--code-bg)",
    color: "var(--ink)",
    fontSize: "0.92rem",
    borderRadius: "0.75rem",
  },
  "&.cm-focused": { outline: "2px solid var(--focus)", outlineOffset: "3px" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.7", minHeight: "16rem" },
  ".cm-content": { padding: "0.85rem 0", caretColor: "var(--ink)" },
  ".cm-gutters": {
    backgroundColor: "var(--code-bg)",
    color: "var(--muted)",
    border: "none",
    borderTopLeftRadius: "0.75rem",
    borderBottomLeftRadius: "0.75rem",
  },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--ink) 5%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--ink)" },
  ".cm-cursor": { borderLeftColor: "var(--ink)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
    backgroundColor: "color-mix(in srgb, var(--react) 28%, transparent) !important",
  },
  ".cm-matchingBracket": { backgroundColor: "color-mix(in srgb, var(--js) 25%, transparent)" },
});

export function CodeEditor({ initialValue, resetKey, label, onChange, onRun }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const handlers = useRef({ onChange, onRun });
  useLayoutEffect(() => {
    handlers.current = { onChange, onRun };
  });

  useEffect(() => {
    if (!host.current) return;
    const runKeys = keymap.of([
      { key: "Mod-Enter", preventDefault: true, run: () => (handlers.current.onRun(), true) },
    ]);
    const state = EditorState.create({
      doc: initialValue,
      extensions: [
        lineNumbers(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        highlightActiveLine(),
        javascript(),
        syntaxHighlighting(codeHighlighter),
        runKeys,
        // Tab indents. CodeMirror lets keyboard users leave with Escape, then Tab.
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        EditorState.tabSize.of(2),
        EditorView.contentAttributes.of({ "aria-label": label, spellcheck: "false", autocorrect: "off", autocapitalize: "off" }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) handlers.current.onChange(update.state.doc.toString());
        }),
        theme,
      ],
    });
    view.current = new EditorView({ state, parent: host.current });
    return () => {
      view.current?.destroy();
      view.current = null;
    };
    // Recreate only on reset; initialValue is read at that moment on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, label]);

  return <div ref={host} dir="ltr" className="overflow-hidden rounded-xl border border-line text-left" />;
}
