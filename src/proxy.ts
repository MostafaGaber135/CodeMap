import createMiddleware from "next-intl/middleware";
import { routing } from "@/interview/i18n/routing";

// An address without a language, such as "/" or "/help", continues in the visitor's language: the
// one chosen on the site before, else the browser's, else Arabic. Pages under /ar and /en do not
// pass through here, so they stay plain static files.
export default createMiddleware(routing);

export const config = {
  // Everything except /ar, /en, the files of Next.js and Vercel, and addresses with a dot (files).
  matcher: ["/((?!(?:ar|en)(?:/|$)|_next|_vercel|.*\\..*).*)"],
};
