// "الـ" (alef, lam, tatweel) followed by a normal space, and the same with a no-break space.
const ARTICLE_SPACE = /الـ /g;
const ARTICLE_NBSP = "الـ ";

/**
 * Arabic writes the article before an English term as "الـ microtasks". A no-break space keeps
 * the two on one line, so a line never ends with a lone "الـ".
 */
function keepArticle(text: string): string {
  return text.replace(ARTICLE_SPACE, ARTICLE_NBSP);
}

/** A word with code in it, and what touches the code: "و`a`،" or, with a no-break space, "الـ `b`". */
const WORD_WITH_CODE = /(?:[^\s`]|\u00a0)*(?:`[^`]*`(?:[^\s`]|\u00a0)*)+/g;

/** Code that no line ends in the middle of: one short name, such as `map` or `Promise.all`. */
const SHORT_NAME = /^[\w$.]{1,14}(\(\))?$/;

/** Code that is wider than a whole line may end that line after one of these signs. */
const AFTER_SIGN = /(?<=[.,(])(?=.)/;

function withBreaks(code: string): React.ReactNode {
  return code.split(AFTER_SIGN).flatMap((piece, i) => (i === 0 ? [piece] : [<wbr key={i} />, piece]));
}

function WordWithCode({ word }: { word: string }) {
  const parts = word.split("`");
  const isCode = (i: number) => i % 2 === 1;
  const isShort = parts.every((part, i) => !isCode(i) || SHORT_NAME.test(part));
  const content = parts.map((part, i) =>
    isCode(i) ? (
      <code key={i} className="code-inline" dir="ltr">
        {isShort ? part : withBreaks(part)}
      </code>
    ) : (
      part
    )
  );
  return isShort ? content : <span className="code-whole">{content}</span>;
}

/** Renders `inline code` between backticks as left-to-right code. */
export function InlineText({ text }: { text: string }) {
  const kept = keepArticle(text);
  const nodes: React.ReactNode[] = [];
  let end = 0;
  for (const { 0: word, index } of kept.matchAll(WORD_WITH_CODE)) {
    nodes.push(kept.slice(end, index), <WordWithCode key={index} word={word} />);
    end = index + word.length;
  }
  return [...nodes, kept.slice(end)];
}

/** A value from the test results, which may be long. */
export function CodeValue({ children }: { children: string }) {
  return (
    <span className="code-whole">
      <code dir="ltr" className="code-inline">
        {withBreaks(children)}
      </code>
    </span>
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
