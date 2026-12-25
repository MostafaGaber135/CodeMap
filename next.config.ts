import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Needed because the app has two root layouts: the old site and the new interview product.
    globalNotFound: true,
  },
};

export default nextConfig;
