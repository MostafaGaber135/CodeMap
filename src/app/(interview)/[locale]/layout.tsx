import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import "../interview.css";
import { localeDirection, routing } from "@/interview/i18n/routing";
import { pageMetadata, SITE_URL } from "@/interview/i18n/metadata";
import { KeyboardInset } from "@/interview/components/layout/KeyboardInset";
import { SiteHeader } from "@/interview/components/layout/SiteHeader";
import { SiteFooter } from "@/interview/components/layout/SiteFooter";
import { StorageNotice } from "@/interview/components/layout/StorageNotice";
import { THEME_SCRIPT } from "@/interview/storage/theme-script";

// IBM Plex Sans Arabic has matching Latin letters, so one family serves both languages.
const sans = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-code",
  display: "swap",
});

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: SITE_URL,
    ...pageMetadata(locale, "", undefined, t("description")),
    title: { default: t("title"), template: "%s | CodeMap" },
    icons: [{ rel: "icon", type: "image/x-icon", url: "/favicon.ico" }],
    // Not public yet (step 4 publishes it): keep it out of search results.
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = {
  // Use the whole screen on phones with a notch; the page keeps its own distance (--safe-*).
  viewportFit: "cover",
  // Android: the keyboard makes the page shorter, so nothing at the bottom is behind it.
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f2ea" },
    { media: "(prefers-color-scheme: dark)", color: "#111614" },
  ],
};

export default async function InterviewLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("common");

  return (
    <html lang={locale} dir={localeDirection[locale]} className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="bg-bg text-ink antialiased">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only start-0 top-0 focus:not-sr-only focus:fixed focus:start-gutter focus:top-[max(1rem,var(--safe-top))] focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
          >
            {t("skipToContent")}
          </a>
          <SiteHeader />
          <StorageNotice />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <KeyboardInset />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
