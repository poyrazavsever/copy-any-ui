"use client";

import { usePathname } from "next/navigation";
import { type BlockKind, blockTitle } from "@/lib/block-title";
import { heroes } from "@/lib/heroes";
import { landingPages } from "@/lib/landing-pages";
import { sections } from "@/lib/sections";

const LISTS = { heroes, sections, pages: landingPages };

/** The block on this page, read from its address. */
export function useBlock() {
  const [, , kind, slug] = usePathname().split("/");
  const block = LISTS[kind as BlockKind]?.find((b) => b.slug === slug);
  if (!block) return null;
  return {
    kind: kind as BlockKind,
    slug: block.slug,
    title: blockTitle(kind as BlockKind, block),
    reference: block.reference,
    /** Its place in the gallery. */
    gallery: `/designs#${"group" in block ? block.group : kind}`,
  };
}
