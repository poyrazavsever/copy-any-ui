import { DemoApp } from "@/components/demo-app";
import { DesignSwitcher } from "@/components/design-switcher";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { ScrollScale } from "@/components/motion/scroll-scale";
import { designs } from "@/lib/designs";

/** Under the horizon: the promise in one sentence, then the app itself changing designs. */
export function Showcase() {
  return (
    <section id="try" className="dark relative scroll-mt-14 overflow-hidden text-white">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(to bottom, #0b2a6b 0%, #071a45 22%, var(--ink) 62%), radial-gradient(ellipse 60% 30% at 50% 0%, rgb(86 175 248 / 0.35), transparent)",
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
            Any look, on the app you already have.{" "}
            <span className="text-white/50">
              Colours, contrast, motion and fonts from one DESIGN.md, onto your shadcn/ui
              components. <span className="serif text-white/80">Untouched.</span>
            </span>
          </h2>
        </RevealOnScroll>

        <div className="mt-14 flex flex-col items-center">
          <div className="relative grid size-16 place-items-center rounded-2xl border border-white/15 bg-gradient-to-b from-white/15 to-white/[0.02] shadow-[0_0_60px_-10px_var(--sky)]">
            {/* biome-ignore lint/performance/noImgElement: a small static SVG */}
            <img src="/brand/icon.svg" alt="" width={40} height={40} className="size-10" />
          </div>
          <div className="relative h-24 w-px overflow-hidden bg-gradient-to-b from-white/40 to-white/5">
            <span className="drape-line-signal absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-[var(--sky)] to-transparent" />
          </div>
          <p className="label text-white/50">Pick a design. Watch the same app change.</p>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-6xl px-5 pb-28">
        <ScrollScale>
          <DesignSwitcher
            designs={designs.map(({ name, title, description, swatches }) => ({
              name,
              title,
              description,
              swatches,
            }))}
          >
            <DemoApp />
          </DesignSwitcher>
        </ScrollScale>
      </div>
      <style href="drapeui-site-signal" precedence="drapeui">{`
        @keyframes drape-line-signal { from { transform: translateY(-2rem); } to { transform: translateY(6rem); } }
        .drape-line-signal { animation: drape-line-signal 2.4s var(--dui-ease-in-out) infinite; }
        @media (prefers-reduced-motion: reduce) { .drape-line-signal { animation: none; opacity: 0; } }
      `}</style>
    </section>
  );
}
