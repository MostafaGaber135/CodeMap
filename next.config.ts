import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// next-intl: Arabic and English (src/interview/i18n).
const withNextIntl = createNextIntlPlugin("./src/interview/i18n/request.ts");

const nextConfig: NextConfig = {
  experimental: {
    // The root layout is inside [locale], so addresses outside /ar and /en need their own 404 page
    // (src/app/global-not-found.tsx).
    globalNotFound: true,
  },
  redirects() {
    // The roadmap pages of the first CodeMap. "/" then picks the language (src/proxy.ts), and the
    // browser keeps #map.
    return [{ source: "/track/:path*", destination: "/#map", permanent: true }];
  },
};

export default withNextIntl(nextConfig);
