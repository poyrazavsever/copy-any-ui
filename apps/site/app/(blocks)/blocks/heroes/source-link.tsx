"use client";

import { Link2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { heroes } from "@/lib/heroes";

/** A small "Source" link on every hero page, crediting the design it was loosely rebuilt from. */
export function SourceLink() {
  const slug = usePathname().split("/").pop();
  const hero = heroes.find((h) => h.slug === slug);
  if (!hero?.reference) return null;
  return (
    <a
      href={hero.reference}
      target="_blank"
      rel="noreferrer"
      className="fixed right-4 bottom-4 z-50 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/85 px-3 py-1.5 font-sans text-black/70 text-xs shadow-sm backdrop-blur hover:text-black"
    >
      <Link2 aria-hidden className="size-3.5" />
      Source
    </a>
  );
}
