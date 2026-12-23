import Link from "next/link";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { Marquee } from "@/components/motion/marquee";
import { heroes } from "@/lib/heroes";
import { sections } from "@/lib/sections";

const shownSections = [
  "globe",
  "shop-grid",
  "bento",
  "hotspots",
  "membership-card",
  "horizontal-gallery",
  "gift-card",
  "exploded",
  "podcast",
  "big-footer",
  "configurator",
  "countdown",
  "chat-reviews",
  "lookbook",
  "schedule",
  "magazine",
];

interface Tile {
  slug: string;
  name: string;
}

/** A rolling row of block stills, with its count and a link to the rest. */
function Row({
  type,
  blocks,
  title,
  href,
  duration,
  reverse,
}: {
  type: "heroes" | "sections";
  blocks: Tile[];
  title: string;
  href: string;
  duration: string;
  reverse?: boolean;
}) {
  return (
    <div>
      <div className="mx-auto flex max-w-7xl items-baseline justify-between gap-6 px-5">
        <h2 className="text-xl tracking-tight sm:text-2xl">{title}</h2>
        <Link
          href={href}
          className="label inline-flex shrink-0 items-center gap-1.5 text-white/70 hover:text-white"
        >
          See all <ArrowNudge />
        </Link>
      </div>
      <Marquee
        label={title}
        duration={duration}
        className={`mt-5 pr-5 [--marquee-gap:1rem] ${reverse ? "[&_.drape-marquee-track]:[animation-direction:reverse]" : ""}`}
      >
        {blocks.map((b) => (
          <Link
            key={b.slug}
            href={`/blocks/${type}/${b.slug}`}
            aria-label={b.name}
            className="block aspect-[16/10] w-64 shrink-0 overflow-hidden rounded-lg bg-white/5 ring-1 ring-white/10 outline-none ring-inset transition-shadow hover:ring-white/40 focus-visible:ring-3 focus-visible:ring-[var(--sky)] sm:w-96"
          >
            {/* biome-ignore lint/performance/noImgElement: a fixed-size still, already sized and compressed */}
            <img
              src={`/${type}/shots/${b.slug}.webp`}
              alt=""
              width={960}
              height={600}
              loading="lazy"
              className="size-full object-cover"
            />
          </Link>
        ))}
      </Marquee>
    </div>
  );
}

/** Every hero and a pick of the sections, rolling past in two rows. */
export function Blocks() {
  const picked = shownSections.flatMap((slug) => sections.find((s) => s.slug === slug) ?? []);
  return (
    <section
      id="blocks"
      className="dark relative grid scroll-mt-14 grid-cols-1 gap-14 bg-[var(--ink)] pt-24 text-white"
    >
      <Row
        type="heroes"
        blocks={heroes}
        title={`${heroes.length} hero sections`}
        href="/designs#heroes"
        duration="150s"
      />
      <Row
        type="sections"
        blocks={picked}
        title={`${sections.length} sections`}
        href="/designs#navigation"
        duration="130s"
        reverse
      />
    </section>
  );
}
