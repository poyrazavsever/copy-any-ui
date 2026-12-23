import type { MetadataRoute } from "next";
import { benchmarks } from "@/lib/benchmarks";
import { designs } from "@/lib/designs";
import { DOC_PAGES } from "@/lib/docs-nav";
import { heroes } from "@/lib/heroes";
import { sections } from "@/lib/sections";
import { TOPICS } from "./(site)/motion/topics";

const base = "https://drapeui.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, priority: 1 },
    { url: `${base}/designs`, priority: 0.9 },
    { url: `${base}/motion`, priority: 0.9 },
    { url: `${base}/benchmarks`, priority: 0.8 },
    ...benchmarks.map((b) => ({ url: `${base}/benchmarks/${b.slug}`, priority: 0.7 })),
    { url: `${base}/docs`, priority: 0.8 },
    ...DOC_PAGES.map((p) => ({ url: `${base}${p.href}`, priority: 0.7 })),
    ...designs.map((d) => ({ url: `${base}/designs/${d.name}`, priority: 0.7 })),
    ...heroes.map((h) => ({ url: `${base}/blocks/heroes/${h.slug}`, priority: 0.6 })),
    ...sections.map((s) => ({ url: `${base}/blocks/sections/${s.slug}`, priority: 0.6 })),
    ...TOPICS.flatMap((t) =>
      t.items
        .filter((i) => !i.anti)
        .map((i) => ({ url: `${base}/motion/${t.key}/${i.slug}`, priority: 0.5 })),
    ),
  ];
}
