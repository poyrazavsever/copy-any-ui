import Link from "next/link";
import { DEMO_COUNT, TOPICS } from "@/app/(site)/motion/topics";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { Marquee } from "@/components/motion/marquee";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { RecipeLink } from "@/components/recipe-link";
import facts from "@/lib/facts.generated.json";
import { MotionPlayground } from "./motion-playground";

const recipes = TOPICS.filter((t) => t.key !== "styles").flatMap((t) =>
  t.items.filter((i) => !i.anti).map((i) => ({ ...i, href: `/motion/${t.key}/${i.slug}` })),
);

/** The motion recipes, live: a playground, then every recipe name rolling past. */
export function MotionSection() {
  const half = Math.ceil(recipes.length / 2);
  return (
    <section id="motion" className="dark relative scroll-mt-14 bg-[var(--ink)] text-white">
      <div className="mx-auto max-w-7xl px-5 pt-28">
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
          <MotionPlayground />
        </div>
      </div>
      <div className="mt-16 grid grid-cols-1 gap-3 overflow-hidden pb-28">
        {[recipes.slice(0, half), recipes.slice(half)].map((row, i) => (
          <Marquee
            // biome-ignore lint/suspicious/noArrayIndexKey: two fixed rows
            key={i}
            label={`Motion recipes, row ${i + 1}`}
            duration={i ? "90s" : "110s"}
            className={i ? "[&_.drape-marquee-track]:[animation-direction:reverse]" : ""}
          >
            {row.map((r) => (
              <RecipeLink
                key={r.href}
                topic={r.topic}
                slug={r.slug}
                className="label mx-1.5 inline-flex items-center rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 whitespace-nowrap text-white/60 transition-colors hover:border-white/25 hover:text-white"
              >
                {r.title}
              </RecipeLink>
            ))}
          </Marquee>
        ))}
      </div>
    </section>
  );
}
