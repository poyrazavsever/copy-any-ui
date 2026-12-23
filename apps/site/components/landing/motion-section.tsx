import Link from "next/link";
import { DEMO_COUNT } from "@/app/(site)/motion/topics";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import facts from "@/lib/facts.generated.json";
import { MotionPlayground } from "./motion-playground";

/** The motion recipes, live: four to try, and the way to the rest. */
export function MotionSection() {
  return (
    <section id="motion" className="dark relative scroll-mt-14 bg-[var(--ink)] text-white">
      <div className="mx-auto max-w-7xl px-5 py-28">
        <div className="grid grid-cols-1 gap-8 border-t border-white/10 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <p className="label inline-flex items-center gap-2 text-white/50">
            <span className="size-1.5 rounded-full bg-[var(--sky)]" /> Motion
          </p>
          <RevealOnScroll>
            <h2 className="text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.1] tracking-[-0.025em]">
              {facts.recipes} motion recipes.{" "}
              <span className="text-white/45">
                Your coding agent reads them, and they move at the pace your DESIGN.md sets:{" "}
                <span className="serif text-white/80">calm, lively or springy.</span>
              </span>
            </h2>
            <Link
              href="/motion"
              className="label mt-6 inline-flex items-center gap-1.5 text-white/70 hover:text-white"
            >
              See all {DEMO_COUNT} live demos <ArrowNudge />
            </Link>
          </RevealOnScroll>
        </div>
        <div className="mt-14">
          <MotionPlayground short />
        </div>
      </div>
    </section>
  );
}
