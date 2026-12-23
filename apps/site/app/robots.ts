import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

/** Everything is open, to search engines and AI crawlers alike. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE}/sitemap.xml` };
}
