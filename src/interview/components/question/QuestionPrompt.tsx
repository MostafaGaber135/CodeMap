"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import type { Question } from "../../content";
import { useLocalized } from "../../i18n/use-localized";
import { CodeBlock } from "../ui/CodeBlock";
import { focusHeading } from "../ui/focus-heading";
import { InlineText } from "../ui/RichText";

interface Props {
  question: Question;
  /** Move focus to the question when it appears, because it replaced another one. */
  focus: boolean;
  headingClassName?: string;
}

/** A question and its code, in the mock interview and the review. */
export function QuestionPrompt({ question, focus, headingClassName = "" }: Props) {
  const t = useTranslations("common");
  const text = useLocalized();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focus) focusHeading(heading.current);
  }, [focus, question.id]);

  return (
    <>
      <h1 ref={heading} tabIndex={-1} className={`${headingClassName} text-2xl font-bold sm:text-3xl`.trim()}>
        <InlineText text={text(question.prompt)} />
      </h1>
      <CodeBlock source={question.code.source} language={question.code.language} label={t("codeLabel")} className="mt-6" />
    </>
  );
}
