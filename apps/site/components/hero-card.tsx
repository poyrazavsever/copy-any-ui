import { Link2 } from "lucide-react";
import Link from "next/link";
import type { HeroBlock } from "@/lib/heroes";

/** A hero block in the gallery: a still of its first screen, its name and who it suits. */
export function HeroCard({ hero, index }: { hero: HeroBlock; index: number }) {
  return (
    // The card holds two links (the block and its source), so the block link is stretched over
    // the card and the source link sits above it.
    <div className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.025] p-1.5 transition-[border-color,background-color] focus-within:ring-3 focus-within:ring-ring/50 hover:border-white/25 hover:bg-white/[0.04]">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-white/5">
        {/* biome-ignore lint/performance/noImgElement: a fixed-size still, already sized and compressed */}
        <img
          src={`/heroes/shots/${hero.slug}.webp`}
          alt={`${hero.name} hero block`}
          width={960}
          height={600}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015] motion-reduce:transition-none"
        />
      </div>
      <div className="flex items-center gap-3 px-3 pt-3 pb-2">
        <span className="label w-6 text-white/35">{String(index + 1).padStart(2, "0")}</span>
        <div className="min-w-0 flex-1">
          <Link
            href={`/blocks/heroes/${hero.slug}`}
            className="text-[15px] text-white outline-none after:absolute after:inset-0 after:z-10"
          >
            {hero.name}
          </Link>
          <p className="label truncate text-white/45">{hero.fits}</p>
        </div>
        <a
          href={hero.reference}
          target="_blank"
          rel="noreferrer"
          className="label relative z-20 inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-white/55 transition-colors hover:border-white/30 hover:text-white"
        >
          <Link2 aria-hidden className="size-3" />
          Source
        </a>
      </div>
    </div>
  );
}
