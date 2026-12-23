import Link from "next/link";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { Marquee } from "@/components/motion/marquee";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { heroes } from "@/lib/heroes";
import { landingPages } from "@/lib/landing-pages";
import { sections } from "@/lib/sections";
import { CommandButton } from "./command-button";

// One list per column. On a phone only the first two columns show.
const wall = [
  ["bakery", "law", "architect"],
  ["furniture", "festival", "fintech"],
  ["barber", "travel", "skincare"],
  ["hotel", "florist", "gym"],
];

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

const css = `
.site-wall { view-timeline: --site-wall block; }
.site-wall-grid { margin-bottom: calc(var(--shift) * -1); }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .site-wall-col { animation: site-wall-up auto linear both; animation-timeline: --site-wall; animation-range: cover 35% cover 100%; }
    .site-wall-col:nth-child(even) { animation-name: site-wall-down; }
  }
}
@keyframes site-wall-up { to { transform: translateY(calc(var(--shift) * -1)); } }
@keyframes site-wall-down { from { transform: translateY(calc(var(--shift) * -1)); } }
`;

/** One landing page in the wall. Resting on it runs the page from top to bottom. */
function PageTile({ slug }: { slug: string }) {
  const page = landingPages.find((p) => p.slug === slug);
  if (!page) return null;
  return (
    <Link
      href={`/blocks/pages/${slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10 outline-none [container-type:size] focus-visible:ring-3 focus-visible:ring-[var(--sky)]"
    >
      {/* biome-ignore lint/performance/noImgElement: a fixed-size still, already sized and compressed */}
      <img
        src={`/pages/shots/${slug}.webp`}
        alt=""
        loading="lazy"
        className="absolute inset-x-0 top-0 min-h-full w-full object-cover object-top transition-transform duration-1000 ease-out group-hover:translate-y-[calc(100cqh-100%)] group-hover:duration-[7s] group-hover:ease-in-out group-focus-visible:translate-y-[calc(100cqh-100%)] group-focus-visible:duration-[7s] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-focus-visible:translate-y-0"
      />
      <span className="absolute bottom-3 left-3 rounded-full bg-[#02050c]/85 px-3 py-1.5 text-[13px] text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        {page.name}
      </span>
    </Link>
  );
}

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
        <h3 className="text-xl tracking-tight sm:text-2xl">{title}</h3>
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

/** Under the horizon: the landing pages as a wall that slides with the scroll, then every hero and a pick of the sections. */
export function Blocks() {
  const picked = shownSections.flatMap((slug) => sections.find((s) => s.slug === slug) ?? []);
  return (
    <section id="blocks" className="dark relative isolate scroll-mt-14 overflow-clip text-white">
      <style href="drapeui-site-wall" precedence="drapeui">
        {css}
      </style>
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(to bottom, #0b2a6b 0, #071a45 22rem, var(--ink) 62rem), radial-gradient(ellipse 60% 30rem at 50% 0, rgb(86 175 248 / 0.35), transparent)",
          backgroundBlendMode: "screen",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
      />

      <div className="mx-auto max-w-4xl px-5 pt-28 text-center">
        <RevealOnScroll>
          <h2 className="text-[clamp(1.9rem,4.2vw,3.25rem)] leading-[1.08] tracking-[-0.03em] text-balance">
            {landingPages.length} landing pages, <span className="serif">ready to copy.</span>{" "}
            <span className="text-white/50">
              One command puts the code and the pictures in your project.
            </span>
          </h2>
        </RevealOnScroll>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <CommandButton command="npx drapeui add bakery" />
          <Link
            href="/designs#pages"
            className="label inline-flex h-10 items-center gap-1.5 px-3 text-white/70 hover:text-white"
          >
            See all {landingPages.length} <ArrowNudge />
          </Link>
        </div>
      </div>

      <div className="site-wall mx-auto mt-14 flow-root max-w-7xl overflow-clip px-5 [--shift:6rem] [mask-image:linear-gradient(to_bottom,transparent,#000_5rem,#000_calc(100%_-_9rem),transparent)] sm:[--shift:10rem]">
        <div className="site-wall-grid grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {wall.map((column, i) => (
            <div
              key={column[0]}
              className={`site-wall-col grid content-start gap-3 sm:gap-4 ${i > 1 ? "max-lg:hidden" : ""}`}
            >
              {column.map((slug) => (
                <PageTile key={slug} slug={slug} />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-14 pt-14 pb-20">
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
      </div>
    </section>
  );
}
