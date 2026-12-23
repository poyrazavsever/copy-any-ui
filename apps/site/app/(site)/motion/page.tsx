import { JsonLd } from "@/components/json-ld";
import { MotionPlayground } from "@/components/landing/motion-playground";
import { PixelField } from "@/components/landing/pixel-field";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { EnterLines } from "@/components/motion/enter-lines";
import { PageDock } from "@/components/page-dock";
import { RecipeLink } from "@/components/recipe-link";
import facts from "@/lib/facts.generated.json";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { DEMO_COUNT, TOPICS } from "./topics";

export const metadata = pageMetadata({
  title: "Motion recipes for shadcn/ui",
  description: `${facts.recipes} motion recipes for shadcn/ui and Tailwind that your coding agent can follow: buttons, text, cards, scroll, backgrounds, cursors and page transitions, all live.`,
  path: "/motion",
  image: "motion",
});

const blurbs: Record<string, string> = {
  scroll: "Things that arrive, pin and move as the reader scrolls.",
  entrance: "What plays once, as the page first paints.",
  hover: "Links, images and rows that answer the pointer.",
  button: "What a button does when pressed, rested on or working.",
  text: "Headlines, numbers and words that move.",
  card: "Surfaces with depth, flips and stacks.",
  background: "Texture and atmosphere behind the content.",
  transition: "Moving from one page or tab to the next.",
  cursor: "The pointer, made part of the design.",
  loading: "Waiting, saving and failing, honestly.",
  styles: "The same recipe in calm, lively and springy.",
  loaders: "Spinners that say what is happening, in a dozen shapes.",
};

export default function MotionIndex() {
  const topics = TOPICS.map((t) => ({ ...t, items: t.items.filter((i) => !i.anti) }));
  return (
    <div className="dark bg-[var(--ink)] text-white">
      <JsonLd graph={[breadcrumbLd([["Motion", "/motion"]])]} />
      <section className="relative isolate -mt-14 overflow-hidden">
        <PixelField />
        <div className="relative mx-auto max-w-5xl px-5 pt-40 pb-40 text-center">
          <p className="label text-white/50">drapeui motion</p>
          <EnterLines
            className="mt-6 text-[clamp(2.5rem,6vw,4.75rem)] leading-[1] tracking-[-0.035em]"
            lines={[
              <>{facts.recipes} recipes.</>,
              <span key="demos" className="serif">
                {DEMO_COUNT} live demos.
              </span>,
            ]}
          />
          <p className="mx-auto mt-6 max-w-xl text-white/60">
            Each one is a recipe your coding agent follows, not a package to install. It reads your
            design's motion tokens, so the same recipe feels calm in one design and springy in
            another. Ask for it in your own words.
          </p>
          <nav
            aria-label="Topics"
            className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-1.5"
          >
            {topics.map((t) => (
              <a
                key={t.key}
                href={`#${t.key}`}
                className="label rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-white/60 backdrop-blur transition-colors hover:border-white/25 hover:text-white"
              >
                {t.name} <span className="text-white/35">{t.items.length}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20">
        <MotionPlayground />
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-5 py-28">
        {topics.map((t, n) => (
          <section key={t.key} id={t.key} className="scroll-mt-20">
            <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <div>
                <p className="label text-white/40">{String(n + 1).padStart(2, "0")}</p>
                <h2 className="mt-2 text-3xl tracking-tight">{t.name}</h2>
                <p className="mt-2 max-w-xs text-sm text-white/50">{blurbs[t.key]}</p>
              </div>
              <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2">
                {t.items.map((p) => (
                  <li key={p.slug} className="min-w-0">
                    <RecipeLink
                      topic={t.key}
                      slug={p.slug}
                      className="group flex h-full min-h-28 flex-col justify-between gap-3 bg-[var(--ink)] p-4 transition-colors hover:bg-[#08101f]"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="text-[15px] text-white">{p.title}</span>
                        <ArrowNudge className="mt-0.5 shrink-0 text-white/30 group-hover:text-[var(--sky)]" />
                      </span>
                      <span className="line-clamp-2 text-xs text-white/45">{p.hint}</span>
                    </RecipeLink>
                  </li>
                ))}
                {t.items.length % 2 === 1 && (
                  <li aria-hidden className="hidden bg-[var(--ink)] sm:block" />
                )}
              </ul>
            </div>
          </section>
        ))}
      </div>
      <PageDock
        label="Motion topics"
        start="Playground"
        topics={topics.map((t) => ({ key: t.key, name: t.name, count: t.items.length }))}
      />
    </div>
  );
}
