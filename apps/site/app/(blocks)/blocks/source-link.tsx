"use client";

import { Link2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { heroes } from "@/lib/heroes";
import { landingPages } from "@/lib/landing-pages";
import { sections } from "@/lib/sections";

const LISTS = { heroes, sections, pages: landingPages };

/** A small "Source" link on every block page, crediting the design it was loosely rebuilt from. */
export function SourceLink() {
  const [, , kind, slug] = usePathname().split("/");
  const block = LISTS[kind as keyof typeof LISTS]?.find((b) => b.slug === slug);
  if (!block) return null;
  return (
    <a
      href={block.reference}
      target="_blank"
      rel="noreferrer"
      className="fixed right-4 bottom-4 z-50 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/85 px-3 py-1.5 font-sans text-black/70 text-xs shadow-sm backdrop-blur hover:text-black"
    >
      <Link2 aria-hidden className="size-3.5" />
      Source
    </a>
  );
}
