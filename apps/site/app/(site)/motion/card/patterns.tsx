import type { ReactNode } from "react";
import { DismissList } from "@/components/motion/dismiss-list";
import { ExpandCard } from "@/components/motion/expand-card";
import { ExpandRow } from "@/components/motion/expand-row";
import { FanCards } from "@/components/motion/fan-cards";
import { Flip } from "@/components/motion/flip";
import { GlowBorder } from "@/components/motion/glow-border";
import { HoverZoom } from "@/components/motion/hover-zoom";
import { SelectCards } from "@/components/motion/select-cards";
import { Spotlight } from "@/components/motion/spotlight";
import { SwipeDeck } from "@/components/motion/swipe-deck";
import { Tilt } from "@/components/motion/tilt";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SkeletonDemo } from "./demos";

export interface CardPattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

const stage = (children: ReactNode, align: "center" | "start" = "center") => (
  <section
    className={`mx-auto grid min-h-[70vh] max-w-4xl grid-cols-[minmax(0,1fr)] gap-8 px-6 py-16 ${align === "center" ? "content-center" : "content-start"}`}
  >
    {children}
  </section>
);

/** A stand-in photo built from theme colours. */
const Picture = ({ tone = 0, className = "" }: { tone?: number; className?: string }) => {
  const tones = [
    "from-primary to-chart-2",
    "from-chart-2 to-chart-3",
    "from-chart-3 to-chart-4",
    "from-chart-4 to-primary",
  ];
  return (
    <span className={`relative block bg-gradient-to-br ${tones[tone % 4]} ${className}`}>
      <span className="absolute left-[12%] top-[18%] size-12 rounded-full bg-background/40" />
      <span className="absolute bottom-[14%] right-[10%] h-16 w-24 rounded-2xl bg-background/25" />
    </span>
  );
};

const PROJECTS = [
  {
    name: "Harbor",
    kind: "Banking app",
    text: "A calm interface for money: slow curves, no bounce.",
  },
  {
    name: "Northwind",
    kind: "Travel site",
    text: "Big photos, quick filters, a booking flow in three steps.",
  },
  { name: "Ledger", kind: "Dashboard", text: "Dense tables that still breathe, with live totals." },
  {
    name: "Nightshift",
    kind: "Music player",
    text: "A dark, playful theme with springy controls.",
  },
];

const POSTS = [
  { title: "Designing with motion tokens", meta: "Guide · 4 min" },
  { title: "Why springs feel alive", meta: "Essay · 6 min" },
  { title: "Reduced motion, done well", meta: "Guide · 5 min" },
];

const card = "rounded-xl border bg-card p-5";

export const CARDS: CardPattern[] = [
  {
    slug: "tilt",
    title: "Card that tilts toward the pointer",
    hint: "Move the mouse across the card: it leans toward the pointer with a soft glare, and settles flat when you leave.",
    render: () =>
      stage(
        <div className="flex justify-center" data-card>
          <Tilt>
            <div className={`w-72 ${card}`} data-probe>
              <p className="text-sm text-muted-foreground">Pro plan</p>
              <p className="mt-2 font-heading text-4xl font-bold">
                $24<span className="text-base font-normal text-muted-foreground"> / month</span>
              </p>
              <p className="mt-6 text-sm">Unlimited projects, priority support.</p>
            </div>
          </Tilt>
        </div>,
      ),
  },
  {
    slug: "spotlight",
    title: "A light that follows the pointer",
    hint: "Move across the three cards: a soft light follows the pointer, and the edge glows where it's closest.",
    render: () =>
      stage(
        <div className="grid gap-4 sm:grid-cols-3">
          {["Fast", "Layered", "Polished"].map((t, i) => (
            <div key={t} data-card {...(i === 1 ? { "data-probe": "" } : {})}>
              <Spotlight radius={160} className="h-40">
                <CardHeader>
                  <CardTitle>{t}</CardTitle>
                  <CardDescription>Motion that fits the brand.</CardDescription>
                </CardHeader>
              </Spotlight>
            </div>
          ))}
        </div>,
      ),
  },
  {
    slug: "image-zoom",
    title: "The picture zooms, the card stays",
    hint: "Rest on a card: only the picture inside grows, clipped by the card, so nothing around it moves.",
    render: () =>
      stage(
        <div className="grid gap-4 sm:grid-cols-3">
          {PROJECTS.slice(0, 3).map((p, i) => (
            <article
              key={p.name}
              data-card
              className="relative overflow-hidden rounded-xl border bg-card"
            >
              <HoverZoom>
                <Picture tone={i} className="aspect-[4/3]" />
              </HoverZoom>
              <div className="p-4">
                <h3 className="font-heading font-semibold">
                  <a
                    href={`#${p.name}`}
                    className="outline-none after:absolute after:inset-0"
                    {...(i === 1 ? { "data-probe": "" } : {})}
                  >
                    {p.name}
                  </a>
                </h3>
                <p className="text-sm text-muted-foreground">{p.kind}</p>
              </div>
            </article>
          ))}
        </div>,
      ),
  },
  {
    slug: "flip",
    title: "Card that turns over",
    hint: "Click a card, or press Enter or Space: it turns over to show its back. Click again to turn it back.",
    render: () =>
      stage(
        <div className="flex flex-wrap justify-center gap-4">
          {["Ada Kaya", "Deniz Ak", "Mert Su"].map((n, i) => (
            <div key={n} data-card {...(i === 1 ? { "data-probe": "" } : {})}>
              <Flip
                className="h-52 w-60 rounded-xl"
                front={
                  <span className="flex size-full flex-col items-center justify-center gap-3 rounded-[inherit] border bg-card">
                    <span className="grid size-14 place-items-center rounded-full bg-primary text-lg font-semibold text-primary-foreground">
                      {n
                        .split(" ")
                        .map((w) => w[0])
                        .join("")}
                    </span>
                    <span className="font-heading font-medium">{n}</span>
                  </span>
                }
                back={
                  <span className="flex size-full flex-col justify-center gap-2 rounded-[inherit] bg-primary p-6 text-primary-foreground">
                    <span className="font-heading font-medium">Design engineer</span>
                    <span className="text-sm opacity-80">
                      Builds the motion system and writes the recipes.
                    </span>
                  </span>
                }
              />
            </div>
          ))}
        </div>,
      ),
  },
  {
    slug: "glow",
    title: "A light runs around the featured card",
    hint: "The middle plan has a light that circles its border slowly. Only one card on the page should have it.",
    render: () =>
      stage(
        <div className="grid items-center gap-4 sm:grid-cols-3">
          {["Starter", "Pro", "Team"].map((t, i) => {
            const body = (
              <div className={`h-52 ${card} ${i === 1 ? "border-0" : ""}`}>
                <p className="text-sm text-muted-foreground">{t}</p>
                <p className="mt-2 font-heading text-3xl font-bold">${[0, 24, 59][i]}</p>
                <p className="mt-4 text-sm text-muted-foreground">Per month, billed yearly.</p>
              </div>
            );
            return (
              <div key={t} data-card {...(i === 1 ? { "data-probe": "" } : {})} className="grid">
                {i === 1 ? (
                  <GlowBorder radius="0.75rem" width="1.5px">
                    {body}
                  </GlowBorder>
                ) : (
                  body
                )}
              </div>
            );
          })}
        </div>,
      ),
  },
  {
    slug: "skeleton",
    title: "Skeletons the size of the cards",
    hint: "Press Load again: grey shapes stand in while the cards load, the same size as the cards, so nothing moves when the words arrive.",
    render: () => stage(<SkeletonDemo />, "start"),
  },
  {
    slug: "expand",
    title: "Card that opens into a larger view",
    hint: "Click a project: the card grows out of its place into a larger view. Escape, the backdrop or Close shrinks it back, and focus returns to the card.",
    render: () =>
      stage(
        <div className="grid gap-4 sm:grid-cols-3">
          {PROJECTS.slice(0, 3).map((p, i) => (
            <div key={p.name} data-card {...(i === 1 ? { "data-probe": "" } : {})}>
              <ExpandCard
                label={`Open ${p.name}`}
                className="overflow-hidden border bg-card text-left"
                preview={
                  <>
                    <Picture tone={i} className="aspect-[4/3]" />
                    <span className="block p-4">
                      <span className="block font-heading font-semibold">{p.name}</span>
                      <span className="block text-sm text-muted-foreground">{p.kind}</span>
                    </span>
                  </>
                }
                detail={
                  <>
                    <Picture tone={i} className="aspect-[16/9]" />
                    <div className="grid gap-3 p-6">
                      <h2 className="font-heading text-2xl font-bold">{p.name}</h2>
                      <p className="text-muted-foreground">{p.kind}</p>
                      <p>{p.text}</p>
                      <p className="text-sm text-muted-foreground">
                        The panel grew from the card you clicked. Its words waited until it had
                        room, so they never stretched.
                      </p>
                    </div>
                  </>
                }
              />
            </div>
          ))}
        </div>,
      ),
  },
  {
    slug: "swipe",
    title: "A deck you sort by swiping",
    hint: "Drag the top card left or right and let go: past a third of the way it flies off, short of that it springs back. The buttons and the arrow keys do the same.",
    render: () =>
      stage(
        <div data-probe>
          <SwipeDeck
            cards={PROJECTS.map((p, i) => ({
              id: p.name,
              label: p.name,
              content: (
                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                  <Picture tone={i} className="pointer-events-none aspect-[4/3]" />
                  <div className="p-5">
                    <p className="font-heading text-xl font-semibold">{p.name}</p>
                    <p className="text-sm text-muted-foreground">{p.text}</p>
                  </div>
                </div>
              ),
            }))}
          />
        </div>,
      ),
  },
  {
    slug: "fan",
    title: "A pile that fans out",
    hint: "Rest on the pile, or Tab into it: the cards fan out like a hand. On a phone they sit half-fanned.",
    render: () =>
      stage(
        <div className="flex justify-center py-10" data-card>
          <FanCards>
            {PROJECTS.slice(0, 4).map((p, i) => (
              <a
                key={p.name}
                href={`#${p.name}`}
                {...(i === 3 ? { "data-probe": "" } : {})}
                className="block w-48 overflow-hidden rounded-xl border bg-card shadow-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Picture tone={i} className="aspect-[3/4]" />
                <span className="block p-3 font-heading text-sm font-semibold">{p.name}</span>
              </a>
            ))}
          </FanCards>
        </div>,
      ),
  },
  {
    slug: "select",
    title: "Cards you choose one of",
    hint: "Pick a plan: the chosen card takes the theme colour and a check springs in. Tab in, then use the arrow keys; they're real radio buttons.",
    render: () =>
      stage(
        <div data-probe>
          <SelectCards
            legend="Plan"
            name="plan"
            defaultValue="pro"
            options={[
              { value: "starter", title: "Starter", description: "One project, community help." },
              { value: "pro", title: "Pro", description: "Unlimited projects, priority help." },
              { value: "team", title: "Team", description: "Shared designs and roles." },
            ]}
          />
        </div>,
      ),
  },
  {
    slug: "dismiss",
    title: "Cards that close the gap when dismissed",
    hint: "Dismiss a notification: it slides aside and fades, then the cards below glide up into its place. Focus moves to the next card.",
    render: () =>
      stage(
        <div className="mx-auto w-full max-w-md" data-probe>
          <DismissList
            cardClassName={`${card} pr-12`}
            empty={<p className="text-center text-sm text-muted-foreground">All caught up.</p>}
            items={[
              ["Build finished", "harbor-web deployed in 42 seconds."],
              ["New comment", "Deniz replied to your note on the pricing page."],
              ["Payment received", "$59 from Nightshift, Team plan."],
              ["Design updated", "Harbor's motion preset changed to calm."],
            ].map(([t, d]) => ({
              id: t,
              label: t,
              content: (
                <>
                  <p className="font-medium">{t}</p>
                  <p className="text-sm text-muted-foreground">{d}</p>
                </>
              ),
            }))}
          />
        </div>,
        "start",
      ),
  },
  {
    slug: "expand-row",
    title: "Panels that widen in a row",
    hint: "Move along the row: the panel under the pointer widens and shows its words, the others narrow. Tab does the same. On a phone they stack.",
    render: () =>
      stage(
        <div data-probe>
          <ExpandRow>
            {PROJECTS.map((p, i) => (
              <a
                key={p.name}
                href={`#${p.name}`}
                data-card
                className="rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="absolute inset-0">
                  <Picture tone={i} className="size-full" />
                </span>
                <span className="absolute inset-x-0 top-[62%] bottom-0 grid content-start gap-1 bg-gradient-to-t from-black/60 to-transparent p-5 text-white">
                  <span data-title className="font-heading text-lg font-semibold">
                    {p.name}
                  </span>
                  <span data-more className="text-sm text-white/85">
                    {p.text}
                  </span>
                </span>
              </a>
            ))}
          </ExpandRow>
        </div>,
      ),
  },
  {
    slug: "grows-height",
    title: "A card that opens a little more on hover",
    hint: "Rest on a card, or Tab to it: it opens smoothly to show a short summary, and the section below glides down with it instead of jumping.",
    render: () =>
      stage(
        <div className="grid gap-4">
          <div className="grid items-start gap-4 sm:grid-cols-3">
            {POSTS.map((p, i) => (
              <div key={p.title} data-card className={`group relative ${card}`}>
                <p className="text-xs text-muted-foreground">{p.meta}</p>
                <h3 className="mt-3 font-heading text-lg font-semibold">
                  <a
                    href={`#g-${i}`}
                    className="outline-none after:absolute after:inset-0"
                    {...(i === 1 ? { "data-probe": "" } : {})}
                  >
                    {p.title}
                  </a>
                </h3>
                <div className="lab-more grid">
                  <p className="min-h-0 overflow-hidden text-sm text-muted-foreground">
                    <span className="block pt-3">
                      A short summary opens under the title, and the row grows with it smoothly.
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div data-card className={`${card} text-sm text-muted-foreground`}>
            The next section moves down with it, smoothly.
          </div>
          <style>{`
            .lab-more { grid-template-rows: 0fr; opacity: 0;
              transition: grid-template-rows var(--dui-duration-slow, 400ms) var(--dui-ease-in-out, ease-in-out),
                opacity var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out); }
            @media (hover: hover) { .group:hover .lab-more { grid-template-rows: 1fr; opacity: 1; } }
            .group:has(:focus-visible) .lab-more { grid-template-rows: 1fr; opacity: 1; }
            @media (prefers-reduced-motion: reduce) { .lab-more { transition: opacity 150ms; } }
          `}</style>
        </div>,
        "start",
      ),
  },
];
