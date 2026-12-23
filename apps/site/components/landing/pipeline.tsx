import { FileText, Globe, LayoutGrid, Library } from "lucide-react";
import { CountUp } from "@/components/motion/count-up";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { StaggerList } from "@/components/motion/stagger-list";
import { designs } from "@/lib/designs";
import facts from "@/lib/facts.generated.json";
import { type Feature, FeatureList } from "./feature-list";

const sources = [
  { icon: LayoutGrid, label: "Gallery", command: "harbor" },
  { icon: FileText, label: "Your file", command: "./DESIGN.md" },
  { icon: Globe, label: "Any link", command: "https://…/DESIGN.md" },
  { icon: Library, label: "awesome-design-md", command: "awesome/linear.app" },
];

const features: Feature[] = [
  {
    title: "Colours, in both modes",
    body: "Your kit's own colour variables, set for light and dark. Named roles are used as they are; the rest is derived from the design's own palette.",
  },
  {
    title: "Contrast you can count on",
    body: "Text pairs meet WCAG AA 4.5:1; focus rings and charts reach 3:1. When a pair falls short, only its lightness moves.",
  },
  {
    title: "Motion with a character",
    body: "Hovers, presses and entrances move at the design's pace: calm, lively or springy, with real damped springs written as CSS linear().",
  },
  {
    title: "Fonts that fit",
    body: "Open fonts as they are. Proprietary ones get a close open stand-in from 2,300 Fontsource families, self-hosted through npm.",
  },
  {
    title: "Your UI kit, untouched",
    body: "shadcn/ui, Tailwind, daisyUI, HeroUI, Nuxt UI, Radix Themes, Mantine, MUI, Chakra UI, Bootstrap or plain CSS. Your component files never change.",
  },
  {
    title: "Look first, step back any time",
    body: "--dry-run shows the diff before anything is written. Every apply is backed up; drapeui undo puts the stylesheet back.",
  },
];

const sheet = [
  ["colors.primary", "#1F6FEB"],
  ["colors.surface", "#F6F8FA"],
  ["rounded.md", "10px"],
  ["typography.body", "Inter 16/24"],
  ["motion", "lively"],
];

const stats = [
  { value: designs.length, label: "Themes in the gallery" },
  { value: facts.recipes, label: "Tested motion recipes" },
  { value: 2300, label: "Open font stand-ins" },
  { value: 4.5, decimals: 1, suffix: ":1", label: "Contrast, at least" },
];

/** The paper section: where a DESIGN.md comes from, what it turns into, and the numbers. */
export function Pipeline() {
  return (
    <section className="light relative bg-[var(--paper)] text-[var(--ink)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage: "radial-gradient(circle, rgb(2 5 12 / 0.13) 1px, transparent 1.5px)",
          backgroundSize: "22px 22px",
          maskImage: "linear-gradient(to bottom, #000, transparent 85%)",
        }}
      />
      <div className="relative mx-auto max-w-7xl px-5 pt-28 pb-10">
        <RevealOnScroll className="mx-auto max-w-3xl text-center">
          <p className="label text-black/50">How it works</p>
          <h2 className="mt-4 text-[clamp(1.9rem,4.2vw,3.25rem)] leading-[1.06] tracking-[-0.03em] text-balance">
            One DESIGN.md in. <span className="serif">Every component</span> out.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-black/55">
            drapeui reads the open DESIGN.md format from Google Labs, checks it with the reference
            linter, and writes one marked block into the stylesheet your components already use.
          </p>
        </RevealOnScroll>

        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="relative min-w-0 overflow-hidden rounded-xl border border-black/10 bg-white/50 backdrop-blur-sm">
            <StaggerList
              className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4"
              itemClassName="min-w-0"
            >
              {sources.map((s) => (
                <div
                  key={s.label}
                  className="flex min-w-0 flex-col items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-3 shadow-[0_1px_0_rgb(0_0_0/0.04)]"
                >
                  <s.icon className="size-4 text-[var(--blue)]" />
                  <span className="label text-black/70">{s.label}</span>
                  <span className="max-w-full truncate font-mono text-[11px] text-black/45">
                    {s.command}
                  </span>
                </div>
              ))}
            </StaggerList>

            <svg
              aria-hidden
              viewBox="0 0 400 60"
              preserveAspectRatio="none"
              className="drape-wires block h-14 w-full text-black/25"
            >
              {[50, 150, 250, 350].map((x) => (
                <path
                  key={x}
                  d={`M${x} 0 V24 Q${x} 30 ${x + (200 - x) * 0.1} 30 H${200 - (200 - x) * 0.1} Q200 30 200 36 V60`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>

            <div className="grid place-items-center px-4 pb-10">
              <div className="w-full max-w-sm">
                <div className="relative">
                  <div className="absolute inset-0 translate-x-4 -translate-y-4 rotate-2 rounded-lg border border-black/10 bg-white/60" />
                  <div className="absolute inset-0 translate-x-2 -translate-y-2 rotate-1 rounded-lg border border-black/10 bg-white/80" />
                  <div className="relative rounded-lg border border-black/15 bg-white p-4 shadow-[0_30px_60px_-30px_rgb(2_5_12/0.35)]">
                    <div className="flex items-center justify-between">
                      <span className="label text-black/60">DESIGN.md</span>
                      <span className="label rounded-sm bg-[var(--ink)] px-1.5 py-0.5 text-white">
                        valid
                      </span>
                    </div>
                    <dl className="mt-3 grid gap-1.5 font-mono text-xs">
                      {sheet.map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-4">
                          <dt className="text-black/45">{k}</dt>
                          <dd className="text-black/80">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
                <div className="mx-auto h-8 w-px bg-gradient-to-b from-black/30 to-transparent" />
                <div className="mx-auto w-fit rounded-full border border-black/15 bg-[var(--ink)] px-4 py-1.5 font-mono text-xs text-white">
                  app/globals.css · 1 block
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <FeatureList features={features} />
          </div>
        </div>
      </div>

      <div className="relative mx-auto grid max-w-7xl grid-cols-2 gap-px px-5 pb-28 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border-t border-black/10 pt-6 pr-4">
            <CountUp
              value={s.value}
              decimals={s.decimals}
              suffix={s.suffix}
              className="block text-[clamp(2.5rem,5vw,4.5rem)] leading-none tracking-[-0.04em]"
            />
            <p className="label mt-3 text-black/50">{s.label}</p>
          </div>
        ))}
      </div>
      <style href="drapeui-site-wires" precedence="drapeui">{`
        @keyframes drape-wire { to { stroke-dashoffset: -14; } }
        .drape-wires path { animation: drape-wire 1.2s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .drape-wires path { animation: none; } }
      `}</style>
    </section>
  );
}
