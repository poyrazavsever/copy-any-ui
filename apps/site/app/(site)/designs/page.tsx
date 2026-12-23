import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { BlockCard } from "@/components/block-card";
import { DesignCard } from "@/components/design-card";
import { HeroCard } from "@/components/hero-card";
import { CommandButton } from "@/components/landing/command-button";
import { PixelField } from "@/components/landing/pixel-field";
import { EnterLines } from "@/components/motion/enter-lines";
import { StaggerList } from "@/components/motion/stagger-list";
import { designs, REPO } from "@/lib/designs";
import { heroes } from "@/lib/heroes";
import { sections } from "@/lib/sections";

export const metadata: Metadata = {
  title: "Designs",
  description:
    "Ready-to-use DESIGN.md files for shadcn/ui. Every one has motion, passes contrast checks and is MIT licensed. Apply any of them in one command.",
};

export default function DesignsPage() {
  return (
    <div className="text-white">
      <section className="relative isolate -mt-14 overflow-hidden">
        <PixelField className="opacity-70" />
        <div className="relative mx-auto max-w-4xl px-5 pt-36 pb-32 text-center">
          <p className="label text-white/50">Gallery</p>
          <EnterLines
            className="mt-6 text-[clamp(2.5rem,6vw,4.75rem)] leading-[1] tracking-[-0.035em]"
            lines={[
              <>{designs.length} designs.</>,
              <span key="pick" className="serif">
                Pick one.
              </span>,
            ]}
          />
          <p className="mx-auto mt-6 max-w-xl text-white/60">
            Every one has motion tokens, passes the contrast checks and is MIT licensed. Each card
            shows real shadcn/ui components wearing it, in light and dark mode.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <CommandButton command="npx drapeui apply <name>" />
            <a
              href="#heroes"
              className="label inline-flex h-10 items-center gap-2 rounded-md border border-white/15 px-4 text-white/75 transition-colors hover:border-white/35 hover:text-white"
            >
              {heroes.length} hero sections <ArrowDown className="size-3.5" />
            </a>
            <a
              href="#sections"
              className="label inline-flex h-10 items-center gap-2 rounded-md border border-white/15 px-4 text-white/75 transition-colors hover:border-white/35 hover:text-white"
            >
              {sections.length} more sections <ArrowDown className="size-3.5" />
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 pb-16">
        <StaggerList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {designs.map((d) => (
            <DesignCard key={d.name} design={d} />
          ))}
        </StaggerList>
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
    </div>
  );
}
