import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BlockCard, PageCard } from "@/components/block-card";
import { DesignCard } from "@/components/design-card";
import { HeroCard } from "@/components/hero-card";
import { CommandButton } from "@/components/landing/command-button";
import { PixelField } from "@/components/landing/pixel-field";
import { EnterLines } from "@/components/motion/enter-lines";
import { StaggerList } from "@/components/motion/stagger-list";
import { PageDock } from "@/components/page-dock";
import { designs, REPO } from "@/lib/designs";
import { heroes } from "@/lib/heroes";
import { landingPages } from "@/lib/landing-pages";
import { sectionGroups, sections } from "@/lib/sections";

export const metadata: Metadata = {
  title: "Designs",
  description:
    "Whole landing pages, hero sections and website sections, each with its own motion, plus DESIGN.md themes for shadcn/ui you can apply in one command.",
};

const topics = [
  {
    key: "pages",
    name: "Landing pages",
    blurb: "Whole pages for one line of business each. Rest on a card to run through it.",
    count: landingPages.length,
  },
  {
    key: "heroes",
    name: "Hero sections",
    blurb: "The first screen, twenty ways.",
    count: heroes.length,
  },
  ...sectionGroups.map((g) => ({
    ...g,
    count: sections.filter((s) => s.group === g.key).length,
  })),
  {
    key: "themes",
    name: "Themes",
    blurb: "DESIGN.md files that dress a shadcn/ui app: light and dark, with motion.",
    count: designs.length,
  },
];

function Topic({ at, aside, children }: { at: number; aside?: ReactNode; children: ReactNode }) {
  const t = topics[at];
  if (!t) return null;
  return (
    <section id={t.key} className="scroll-mt-20 border-t border-white/10 pt-5">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <p className="label text-white/40">{String(at + 1).padStart(2, "0")}</p>
          <h2 className="mt-2 text-3xl tracking-tight">
            {t.name} <span className="text-white/35">{t.count}</span>
          </h2>
          <p className="mt-2 max-w-md text-sm text-white/50">{t.blurb}</p>
        </div>
        {aside}
      </div>
      <StaggerList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </StaggerList>
    </section>
  );
}

export default function DesignsPage() {
  return (
    <div className="dark bg-[var(--ink)] text-white">
      <section className="relative isolate -mt-14 overflow-hidden">
        <PixelField className="opacity-70" />
        <div className="relative mx-auto max-w-4xl px-5 pt-40 pb-36 text-center">
          <EnterLines
            className="text-[clamp(2.5rem,6vw,4.75rem)] leading-[1] tracking-[-0.035em]"
            lines={[
              <>{landingPages.length + heroes.length + sections.length} blocks.</>,
              <span key="pick" className="serif">
                Pick one.
              </span>,
            ]}
          />
          <p className="mx-auto mt-6 max-w-xl text-white/60">
            Whole landing pages, heroes and sections, each with one motion of its own. Every one is
            loosely rebuilt from a public design and links to it.
          </p>
          <nav
            aria-label="Categories"
            className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-1.5"
          >
            {topics.map((t) => (
              <a
                key={t.key}
                href={`#${t.key}`}
                className="label rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-white/60 backdrop-blur transition-colors hover:border-white/25 hover:text-white"
              >
                {t.name} <span className="text-white/35">{t.count}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-24 px-5 pt-8 pb-24">
        <Topic at={0}>
          {landingPages.map((p, i) => (
            <PageCard key={p.slug} page={p} index={i} />
          ))}
        </Topic>
        <Topic at={1}>
          {heroes.map((h, i) => (
            <BlockCard key={h.slug} block={h} type="heroes" index={i} />
          ))}
        </Topic>
        {sectionGroups.map((g, n) => (
          <Topic key={g.key} at={n + 2}>
            {sections
              .filter((s) => s.group === g.key)
              .map((s, i) => (
                <BlockCard key={s.slug} block={s} type="sections" index={i} />
              ))}
          </Topic>
        ))}
        <Topic at={topics.length - 1} aside={<CommandButton command="npx drapeui apply <name>" />}>
          {designs.map((d) => (
            <DesignCard key={d.name} design={d} />
          ))}
        </Topic>
      </div>

      <section id="heroes" className="mx-auto max-w-7xl scroll-mt-20 px-5 pt-12 pb-20">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-[clamp(2rem,4vw,3rem)] leading-[1.05] tracking-[-0.03em]">
            {heroes.length} hero sections. <span className="serif">Open one.</span>
          </h2>
          <p className="max-w-md text-white/55 sm:text-right">
            Each opens full screen, at desktop and phone width. Loosely rebuilt from public designs,
            with the source credited on every one.
          </p>
        </div>
        <StaggerList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {heroes.map((h, i) => (
            <BlockCard key={h.slug} block={h} type="heroes" index={i} />
          ))}
        </StaggerList>
      </section>

      <section id="sections" className="mx-auto max-w-7xl scroll-mt-20 px-5 pt-12 pb-20">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-[clamp(2rem,4vw,3rem)] leading-[1.05] tracking-[-0.03em]">
            {sections.length} more sections. <span className="serif">All different.</span>
          </h2>
          <p className="max-w-md text-white/55 sm:text-right">
            Pricing, reviews, footers, maps and more, each with one motion of its own. Open one and
            move things around.
          </p>
        </div>
        <StaggerList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s, i) => (
            <BlockCard key={s.slug} block={s} type="sections" index={i} />
          ))}
        </StaggerList>
      </section>

      <div className="mx-auto max-w-7xl px-5 pb-28">
        <div className="grid grid-cols-1 gap-6 rounded-xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <p className="label text-white/50">Want 130 more?</p>
            <p className="mt-3 max-w-2xl text-lg text-white/85">
              Apply any design from{" "}
              <a
                href="https://github.com/VoltAgent/awesome-design-md"
                className="text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
              >
                awesome-design-md
              </a>{" "}
              with{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] whitespace-nowrap text-white">
                npx drapeui apply awesome/&lt;folder&gt;
              </code>
              .
            </p>
          </div>
          <a
            href={`${REPO}/blob/main/designs/README.md`}
            className="label inline-flex h-10 items-center justify-center gap-2 rounded-md bg-white px-4 text-[var(--ink)] transition-colors hover:bg-white/90"
          >
            Add yours to the gallery <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </div>
      <PageDock topics={topics} label="Design categories" start="Categories" />
    </div>
  );
}
