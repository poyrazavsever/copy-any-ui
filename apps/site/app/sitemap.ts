import type { MetadataRoute } from "next";
import { designs } from "@/lib/designs";

const base = "https://drapeui.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, priority: 1 },
    { url: `${base}/designs`, priority: 0.9 },
    { url: `${base}/docs`, priority: 0.8 },
    ...designs.map((d) => ({ url: `${base}/designs/${d.name}`, priority: 0.7 })),
  ];
}
