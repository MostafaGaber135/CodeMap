import { highlightLines } from "../../code/highlight";

interface Props {
  source: string;
  language: "js" | "jsx";
  /** Accessible name, e.g. "الكود". */
  label?: string;
  className?: string;
}

/** Highlighted, read-only code. Always left to right. Works in server and client components. */
export function CodeBlock({ source, language, label, className = "" }: Props) {
  const lines = highlightLines(source, language);
  return (
    <figure className={`code-block overflow-hidden rounded-xl border border-line ${className}`} dir="ltr">
      {label ? <figcaption className="sr-only">{label}</figcaption> : null}
      <pre className="overflow-x-auto px-4 py-3.5 sm:px-5" tabIndex={0} aria-label={label}>
        <code>
          {lines.map((tokens, i) => (
            <span key={i} className="block min-h-[1.7em]">
              {tokens.map((tok, j) =>
                tok.className ? (
                  <span key={j} className={tok.className}>
                    {tok.text}
                  </span>
                ) : (
                  tok.text
                )
              )}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
