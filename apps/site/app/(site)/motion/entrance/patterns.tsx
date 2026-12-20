import type { ReactNode } from "react";
import { DrawOnLoad } from "@/components/motion/draw-on-load";
import { Enter } from "@/components/motion/enter";
import { EnterLines } from "@/components/motion/enter-lines";
import { SplitReveal } from "@/components/motion/split-reveal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Frame } from "../frame";
import { HydrationGate } from "./hydration-gate";
import { StartingStyle } from "./starting-style";

export interface EntrancePattern {
  slug: string;
  title: string;
  /** What to watch for, shown in the bar and the index. */
  hint: string;
  render: () => ReactNode;
}

const HEADLINE = "Ship a design of your own";
const SUB = "drapeui turns one DESIGN.md into a finished theme, in one command.";

const hero = (children: ReactNode) => (
  <section className="mx-auto grid min-h-[85vh] max-w-5xl content-center gap-6 px-6 py-16">
    {children}
  </section>
);
const eyebrow = <p className="text-sm font-medium text-primary">New in 0.1</p>;
const h1 = (
  <h1 className="font-heading text-5xl leading-[1.05] font-bold tracking-tight md:text-7xl">
    {HEADLINE}
  </h1>
);
const sub = <p className="max-w-xl text-lg text-muted-foreground">{SUB}</p>;
const buttons = (
  <div className="flex gap-3">
    <Button>Get started</Button>
    <Button variant="outline">Read the docs</Button>
  </div>
);
const feature = (title: string) => (
  <Card className="p-6">
    <h3 className="font-heading text-lg font-semibold">{title}</h3>
    <p className="mt-2 text-sm text-muted-foreground">
      One clear sentence about what this does for you.
    </p>
  </Card>
);

// A simple original mark: a rounded tile with a fold, drawn as two paths.
const LOGO = [
  "M14 6 H50 A8 8 0 0 1 58 14 V50 A8 8 0 0 1 50 58 H14 A8 8 0 0 1 6 50 V14 A8 8 0 0 1 14 6 Z",
  "M18 24 C 28 18, 36 30, 46 24 M18 36 C 28 30, 36 42, 46 36",
];

export const ENTRANCES: EntrancePattern[] = [
  {
    slug: "hero-sequence",
    title: "Hero sequence",
    hint: "Label, headline, line, buttons and picture rise in one after another, a beat apart.",
    render: () =>
      hero(
        <>
          <Enter order={0}>{eyebrow}</Enter>
          <Enter order={1}>{h1}</Enter>
          <Enter order={2}>{sub}</Enter>
          <Enter order={3}>{buttons}</Enter>
          <Enter order={4} effect="scale" className="mt-6">
            <div data-probe>
              <Frame />
            </div>
          </Enter>
        </>,
      ),
  },
  {
    slug: "fade",
    title: "Plain fade",
    hint: "The whole hero simply fades in, all at once. The baseline the others are measured against.",
    render: () =>
      hero(
        <Enter effect="fade">
          <div data-probe className="grid gap-6">
            {eyebrow}
            {h1}
            {sub}
            {buttons}
          </div>
        </Enter>,
      ),
  },
  {
    slug: "blur-in",
    title: "Out of a blur",
    hint: "The headline and line come into focus from a soft blur, like a camera finding focus.",
    render: () =>
      hero(
        <>
          {eyebrow}
          <Enter effect="blur" order={0}>
            {h1}
          </Enter>
          <Enter effect="blur" order={1}>
            <div data-probe>{sub}</div>
          </Enter>
          {buttons}
        </>,
      ),
  },
  {
    slug: "scale-in",
    title: "Picture scales in",
    hint: "The text is there from the start; only the product picture grows into place.",
    render: () =>
      hero(
        <>
          {h1}
          {sub}
          <Enter effect="scale" className="mt-6">
            <div data-probe>
              <Frame />
            </div>
          </Enter>
        </>,
      ),
  },
  {
    slug: "lines",
    title: "Lines from behind an edge",
    hint: "Each line of the headline slides up from behind an invisible edge, one after another.",
    render: () =>
      hero(
        <>
          <EnterLines
            lines={["Ship a design", "of your own,", "in one command."]}
            className="font-heading text-5xl leading-[1.05] font-bold tracking-tight md:text-7xl"
          />
          <Enter effect="fade" order={4}>
            <div data-probe>{sub}</div>
          </Enter>
        </>,
      ),
  },
  {
    slug: "split-words",
    title: "Word by word",
    hint: "The headline rises in one word at a time.",
    render: () =>
      hero(
        <>
          <div data-probe>
            <SplitReveal
              text={HEADLINE}
              className="font-heading text-5xl leading-[1.05] font-bold tracking-tight md:text-7xl"
            />
          </div>
          {sub}
        </>,
      ),
  },
  {
    slug: "split-letters",
    title: "Letter by letter",
    hint: "The headline rises in one letter at a time. Compare how long it takes with word by word.",
    render: () =>
      hero(
        <>
          <div data-probe>
            <SplitReveal
              by="letter"
              stagger="25ms"
              text={HEADLINE}
              className="font-heading text-5xl leading-[1.05] font-bold tracking-tight md:text-7xl"
            />
          </div>
          {sub}
        </>,
      ),
  },
  {
    slug: "curtain",
    title: "Curtain wipe",
    hint: "The picture is wiped in from the left like a curtain opening, while the text rises.",
    render: () =>
      hero(
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="grid gap-6">
            <Enter order={0}>{h1}</Enter>
            <Enter order={1}>{sub}</Enter>
          </div>
          <Enter effect="curtain" order={1}>
            <div
              data-probe
              className="grid h-80 place-items-center rounded-[var(--radius)] bg-gradient-to-br from-primary to-chart-2 text-2xl font-bold text-primary-foreground"
            >
              Your product
            </div>
          </Enter>
        </div>,
      ),
  },
  {
    slug: "nav-drop",
    title: "Navigation drops in",
    hint: "The logo and links drop in from above, one by one, before the page below settles.",
    render: () => (
      <>
        <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Enter effect="drop" order={0}>
            <span className="font-heading font-bold">Acme</span>
          </Enter>
          <nav className="flex gap-6 text-sm text-muted-foreground">
            {["Product", "Pricing", "Docs", "Sign in"].map((t, i) => (
              <Enter key={t} effect="drop" order={i + 1}>
                <span data-probe={i === 3 ? "" : undefined}>{t}</span>
              </Enter>
            ))}
          </nav>
        </header>
        {hero(
          <>
            {h1}
            {sub}
          </>,
        )}
      </>
    ),
  },
  {
    slug: "logo-draw",
    title: "Logo draws itself",
    hint: "The mark draws itself stroke by stroke: first the tile, then the fold.",
    render: () =>
      hero(
        <>
          <div data-probe className="text-primary">
            <DrawOnLoad
              paths={LOGO}
              viewBox="0 0 64 64"
              width={3}
              fill={false}
              className="size-28"
            />
          </div>
          {h1}
        </>,
      ),
  },
  {
    slug: "badge-pop",
    title: "Badge pops in",
    hint: "After the headline settles, a small badge springs in with a little overshoot.",
    render: () =>
      hero(
        <>
          <Enter effect="pop" order={3} className="w-fit">
            <span
              data-probe
              className="inline-block rounded-full bg-primary px-3 py-1 text-sm font-medium text-primary-foreground"
            >
              New in 0.1
            </span>
          </Enter>
          <Enter order={0}>{h1}</Enter>
          <Enter order={1}>{sub}</Enter>
        </>,
      ),
  },
  {
    slug: "cards",
    title: "Cards cascade in",
    hint: "Six cards above the fold rise in one after another as the page opens.",
    render: () =>
      hero(
        <>
          {h1}
          <div className="grid gap-4 md:grid-cols-3">
            {["Fast", "Private", "Open", "Typed", "Tested", "Small"].map((t, i) => (
              <Enter key={t} order={i}>
                <div data-probe={i === 5 ? "" : undefined}>{feature(t)}</div>
              </Enter>
            ))}
          </div>
        </>,
      ),
  },
  {
    slug: "slow-sequence",
    title: "Too slow (anti-pattern)",
    hint: "The same hero with long steps and long durations. Notice how long you wait before you can read the buttons.",
    render: () =>
      hero(
        [eyebrow, h1, sub, buttons].map((el, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed list
          <Enter key={i} delay={`${i * 450}ms`} length={4}>
            <div data-probe={i === 3 ? "" : undefined}>{el}</div>
          </Enter>
        )),
      ),
  },
  {
    slug: "hydration-gate",
    title: "Hidden until JavaScript (anti-pattern)",
    hint: "The usual library way: the page arrives hidden and appears once JavaScript has loaded. On a slow phone you stare at a blank page.",
    render: () =>
      hero(
        <>
          <HydrationGate order={0}>{h1}</HydrationGate>
          <HydrationGate order={1}>
            <div data-probe>{sub}</div>
          </HydrationGate>
          <HydrationGate order={2}>{buttons}</HydrationGate>
        </>,
      ),
  },
  {
    slug: "starting-style",
    title: "@starting-style instead of keyframes",
    hint: "The same rise written as a CSS transition from a starting style. Does it play when the page first loads?",
    render: () =>
      hero(
        <>
          <StartingStyle order={0}>{h1}</StartingStyle>
          <StartingStyle order={1}>
            <div data-probe>{sub}</div>
          </StartingStyle>
          <StartingStyle order={2}>{buttons}</StartingStyle>
        </>,
      ),
  },
];
