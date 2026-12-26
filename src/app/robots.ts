import type { MetadataRoute } from "next";
import { SITE_URL } from "@/interview/i18n/metadata";

// Everything may be read. Pages that should not be listed say so themselves (pageMetadata): a page
// blocked here could still be listed, because the search engine would never see that.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: new URL("/sitemap.xml", SITE_URL).href };
}
