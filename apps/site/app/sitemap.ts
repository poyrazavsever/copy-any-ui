import type { MetadataRoute } from "next";
import { designs } from "@/lib/designs";
import { DOC_PAGES } from "@/lib/docs-nav";
import { blocks, SITE } from "@/lib/seo";
import { TOPICS } from "./(site)/motion/topics";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, images: [`${SITE}/og/home.jpg`] },
    { url: `${SITE}/designs`, images: [`${SITE}/og/designs.jpg`] },
    { url: `${SITE}/motion`, images: [`${SITE}/og/motion.jpg`] },
    { url: `${SITE}/docs` },
    ...DOC_PAGES.map((p) => ({ url: `${SITE}${p.href}` })),
    ...blocks.map((b) => ({
      url: `${SITE}${b.path}`,
      images: [`${SITE}/og/${b.kind}/${b.slug}.jpg`],
    })),
    ...designs.map((d) => ({
      url: `${SITE}/designs/${d.name}`,
      images: [`${SITE}/og/themes/${d.name}.jpg`],
    })),
    ...TOPICS.flatMap((t) => [
      { url: `${SITE}/motion/${t.key}` },
      ...t.items.filter((i) => !i.anti).map((i) => ({ url: `${SITE}/motion/${t.key}/${i.slug}` })),
    ]),
  ];
}
