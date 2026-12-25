import { highlightCode, tagHighlighter, tags as t } from "@lezer/highlight";
import { parser } from "@lezer/javascript";

/** Token classes shared by the static code blocks and the editor (colours in interview.css). */
export const codeHighlighter = tagHighlighter([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.definitionKeyword, t.operatorKeyword], class: "tok-keyword" },
  { tag: [t.bool, t.null, t.atom, t.self], class: "tok-bool" },
  { tag: [t.string, t.special(t.string)], class: "tok-string" },
  { tag: [t.regexp, t.escape], class: "tok-string2" },
  { tag: t.number, class: "tok-number" },
  { tag: [t.lineComment, t.blockComment, t.comment], class: "tok-comment" },
  { tag: [t.propertyName, t.function(t.propertyName)], class: "tok-propertyName" },
  { tag: [t.typeName, t.className, t.tagName, t.angleBracket], class: "tok-tagName" },
  { tag: [t.definition(t.variableName), t.function(t.definition(t.variableName))], class: "tok-definition" },
  { tag: [t.punctuation, t.separator, t.bracket, t.operator, t.derefOperator], class: "tok-punctuation" },
]);

const parsers = {
  js: parser,
  jsx: parser.configure({ dialect: "jsx" }),
};

export interface Token {
  text: string;
  className: string;
}

/** Splits code into lines of highlighted tokens. Pure, so it runs on the server and in the browser. */
export function highlightLines(source: string, language: "js" | "jsx"): Token[][] {
  const lines: Token[][] = [[]];
  const tree = parsers[language].parse(source);
  highlightCode(
    source,
    tree,
    codeHighlighter,
    (text, className) => lines[lines.length - 1].push({ text, className }),
    () => lines.push([])
  );
  return lines;
}
