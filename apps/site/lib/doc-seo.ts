import type { Metadata } from "next";
import { DOC_PAGES } from "./docs-nav";
import { pageMetadata } from "./seo";

/** A docs page's metadata, from its entry in the sidebar list. */
export function docMetadata(href: string): Metadata {
  const page = DOC_PAGES.find((p) => p.href === href);
  if (!page) throw new Error(`${href} is missing from lib/docs-nav.ts`);
  return pageMetadata({
    title: `${page.title} · Docs`,
    description: page.search,
    path: href,
    image: "docs",
    imageAlt: "drapeui docs",
    type: "article",
  });
}
