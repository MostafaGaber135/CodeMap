"use client";

import { useEffect, useRef } from "react";

/** The single narrow column most pages use. */
export function PageColumn({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">{children}</div>;
}

/**
 * The page's h1. `focusOnMount` is for a view that replaces another one on the same page, so
 * keyboard and screen reader users land on it.
 */
export function PageTitle({ children, focusOnMount = false }: { children: React.ReactNode; focusOnMount?: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusOnMount) heading.current?.focus();
  }, [focusOnMount]);
  return (
    <h1 ref={heading} tabIndex={focusOnMount ? -1 : undefined} className="text-3xl font-bold sm:text-4xl">
      {children}
    </h1>
  );
}
