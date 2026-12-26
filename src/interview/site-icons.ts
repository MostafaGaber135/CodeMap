import type { Metadata } from "next";

/** The browser tab and home screen icons, in public/. All are drawn from icon.svg. */
export const siteIcons: Metadata["icons"] = {
  icon: [
    { url: "/favicon.ico", sizes: "48x48" },
    { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
  ],
  apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
};
