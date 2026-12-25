import { Fragment } from "react";

// "الـ" (alef, lam, tatweel) followed by a normal space, and the same with a no-break space.
const ARTICLE_SPACE = /الـ /g;
const ARTICLE_NBSP = "الـ ";

/**
 * Arabic writes the article before an English term as "الـ microtasks". A no-break space keeps
 * the two on one line, so a line never ends with a lone "الـ".
 */
export function keepArticle(text: string): string {
  return text.replace(ARTICLE_SPACE, ARTICLE_NBSP);
}

/**
 * Short code such as `useEffect` stays on one line. Longer code, such as a whole expression,
 * may wrap: on a phone it would otherwise push the page sideways.
 */
export function inlineCodeClass(code: string): string {
  return code.includes(" ") || code.length > 24 ? "code-inline code-wrap" : "code-inline";
}

/** Renders `inline code` between backticks as left-to-right code. */
export function InlineText({ text }: { text: string }) {
  const parts = keepArticle(text).split("`");
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className={inlineCodeClass(part)} dir="ltr">
            {part}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

/** Paragraphs split on blank lines, with inline code. */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {text.split(/\n\s*\n/).map((para, i) => (
        <p key={i}>
          <InlineText text={para} />
        </p>
      ))}
    </div>
  );
}
