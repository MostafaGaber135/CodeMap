import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// next-intl: Arabic and English for the interview product (src/interview/i18n).
const withNextIntl = createNextIntlPlugin("./src/interview/i18n/request.ts");

const nextConfig: NextConfig = {
  experimental: {
    // Needed because the app has two root layouts: the old site and the new interview product.
    globalNotFound: true,
  },
};

export default withNextIntl(nextConfig);
