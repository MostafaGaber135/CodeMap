import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./interview.css";
import { getDictionary } from "@/interview/i18n";
import { SiteHeader } from "@/interview/components/SiteHeader";
import { SiteFooter } from "@/interview/components/SiteFooter";
import { THEME_SCRIPT } from "@/interview/components/theme";

const arabic = IBM_Plex_Sans_Arabic({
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

export const metadata: Metadata = {
  title: { default: "CodeMap: تدريب على مقابلات البرمجة", template: "%s | CodeMap" },
  description: "تدرّب بالعربي على أسئلة مقابلات JavaScript و React، مع إجابة قصيرة للمقابلة وشرح أعمق وتحديات كود.",
  icons: [{ rel: "icon", type: "image/x-icon", url: "/favicon.ico" }],
  // Prototype: keep it out of search results until it is approved.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f2ea" },
    { media: "(prefers-color-scheme: dark)", color: "#111614" },
  ],
};

export default function InterviewLayout({ children }: { children: React.ReactNode }) {
  const t = getDictionary();
  return (
    <html lang={t.locale} dir={t.dir} className={`${arabic.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="bg-bg text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
        >
          {t.skipToContent}
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
