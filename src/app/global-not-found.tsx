import type { Metadata } from "next";
import "./(interview)/interview.css";
import { fontVariables } from "@/interview/components/layout/fonts";
import { buttonPrimary } from "@/interview/components/ui/styles";
import { messages } from "@/interview/i18n/messages";
import { localeDirection, routing } from "@/interview/i18n/routing";
import { THEME_SCRIPT } from "@/interview/storage/theme-script";

// 404 for addresses that belong to no language: files that do not exist, such as /old-page.html.
// Any other unknown address first gets a language (src/proxy.ts) and then that language's own 404
// ([locale]/not-found.tsx). This page has no language, so it says the same thing in each one.

export const metadata: Metadata = {
  title: "404 | CodeMap",
  icons: [{ rel: "icon", type: "image/x-icon", url: "/favicon.ico" }],
};

export default function GlobalNotFound() {
  return (
    <html lang={routing.defaultLocale} dir={localeDirection[routing.defaultLocale]} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="bg-bg text-ink antialiased">
        <main className="mx-auto w-full max-w-3xl px-gutter pt-page-top pb-12">
          <p className="font-mono text-sm text-muted">404</p>
          {routing.locales.map((locale) => {
            const text = messages[locale].notFound;
            return (
              <section key={locale} lang={locale} dir={localeDirection[locale]} className="mt-2 mb-14">
                <h1 className="text-3xl font-bold">{text.title}</h1>
                <p className="mt-3 text-lg text-muted">{text.body}</p>
                <a href={`/${locale}#map`} className={`${buttonPrimary} mt-8`}>
                  {text.action}
                </a>
              </section>
            );
          })}
        </main>
      </body>
    </html>
  );
}
