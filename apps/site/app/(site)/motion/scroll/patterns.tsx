import { Fragment, type ReactNode } from "react";
import { BackToTop } from "@/components/motion/back-to-top";
import { DrawPath } from "@/components/motion/draw-path";
import { HighlightText } from "@/components/motion/highlight-text";
import { HorizontalScroll } from "@/components/motion/horizontal-scroll";
import { MascotPeek } from "@/components/motion/mascot-peek";
import { MaskReveal } from "@/components/motion/mask-reveal";
import { Parallax } from "@/components/motion/parallax";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { ScrollCounter } from "@/components/motion/scroll-counter";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { ScrollRows } from "@/components/motion/scroll-rows";
import { ScrollScale } from "@/components/motion/scroll-scale";
import { SectionColor } from "@/components/motion/section-color";
import { ShrinkingHeader } from "@/components/motion/shrinking-header";
import { SideIn } from "@/components/motion/side-in";
import { SmartHeader } from "@/components/motion/smart-header";
import { SnapSections } from "@/components/motion/snap-sections";
import { StackCards } from "@/components/motion/stack-cards";
import { StaggerList } from "@/components/motion/stagger-list";
import { StickyStory } from "@/components/motion/sticky-story";
import { Card } from "@/components/ui/card";
import { Frame } from "../frame";
import { Mascot } from "./mascot";
import { RevealCss } from "./reveal-css";

const parallaxScene = (overflow: string) => (
  <div className={`relative h-[90vh] rounded-2xl bg-muted ${overflow}`}>
    <Parallax offset={220} className="absolute -left-10 top-10">
      <div className="size-72 rounded-full bg-primary/30 blur-2xl" />
    </Parallax>
    <Parallax offset={120} className="absolute right-[8%] top-[12%]">
      <div className="size-24 rotate-12 rounded-3xl bg-chart-2" />
    </Parallax>
    <Parallax offset={80} className="absolute left-[10%] bottom-[14%]">
      <div className="size-16 rounded-full bg-chart-3" />
    </Parallax>
    <Parallax offset={-120} className="absolute inset-x-[18%] top-[22%]">
      <Frame />
    </Parallax>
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

const container = (children: ReactNode) => (
  <div className="mx-auto max-w-5xl px-6 py-24">{children}</div>
);

export interface LabPattern {
  slug: string;
  title: string;
  /** What to watch for, shown on the page and in the index. */
  hint: string;
  /** Rendered between an intro screen and an outro, unless `bare`. */
  render: () => ReactNode;
  /** The pattern owns the whole page (headers, snap containers). */
  bare?: boolean;
}

export const PATTERNS: LabPattern[] = [
  {
    slug: "reveal",
    title: "Reveal on scroll (IntersectionObserver)",
    hint: "Each card fades and rises once, the first time it scrolls in. Scroll back up: they stay.",
    render: () =>
      container(
        <div className="space-y-24">
          {["Plan", "Build", "Ship"].map((t) => (
            <RevealOnScroll key={t}>{feature(t)}</RevealOnScroll>
          ))}
        </div>,
      ),
  },
  {
    slug: "reveal-css",
    title: "Reveal: once, or with the scroll",
    hint: "Two ways to do the same entrance. Scroll down, then back up: the left column stays put, the right one plays backwards with your scroll.",
    render: () =>
      container(
        <div className="grid grid-cols-2 gap-6">
          <p className="text-sm font-medium text-primary">Once (script)</p>
          <p className="text-sm font-medium text-primary">With the scroll (CSS only)</p>
          {["Plan", "Build", "Ship"].map((t) => (
            <Fragment key={t}>
              <RevealOnScroll className="mb-32">{feature(t)}</RevealOnScroll>
              <RevealCss className="mb-32">{feature(t)}</RevealCss>
            </Fragment>
          ))}
        </div>,
      ),
  },
  {
    slug: "stagger",
    title: "Staggered list",
    hint: "The six cards come in one after another, not all at once.",
    render: () =>
      container(
        <StaggerList className="grid gap-4 md:grid-cols-3">
          {["Fast", "Private", "Open", "Typed", "Tested", "Small"].map((t) => (
            <div key={t}>{feature(t)}</div>
          ))}
        </StaggerList>,
      ),
  },
  {
    slug: "parallax",
    title: "Parallax layers",
    hint: "Four layers move at different speeds: the blurred circle drifts slowest, the screen in front moves fastest. That difference is the depth.",
    render: () => container(parallaxScene("overflow-clip")),
  },
  {
    slug: "parallax-hidden",
    title: "Parallax: the overflow trap",
    hint: "The same scene twice. The left one clips with overflow: clip and moves. The right one uses overflow: hidden and stays frozen. One word breaks it.",
    render: () =>
      container(
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-medium text-primary">overflow: clip (moves)</p>
            {parallaxScene("overflow-clip")}
          </div>
          <div data-trap>
            <p className="mb-3 text-sm font-medium text-destructive">overflow: hidden (frozen)</p>
            {parallaxScene("overflow-hidden")}
          </div>
        </div>,
      ),
  },
  {
    slug: "progress",
    title: "Reading progress bar",
    hint: "Watch the bar at the very top: it fills as you read and empties as you scroll back.",
    render: () => (
      <>
        <ScrollProgress />
        {container(
          <article className="prose space-y-6">
            {Array.from({ length: 12 }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: filler paragraphs
              <p key={i} className="text-muted-foreground">
                A long article needs a sense of how far there is to go. This paragraph is filler so
                the page has something to read through while the bar at the top fills.
              </p>
            ))}
          </article>,
        )}
      </>
    ),
  },
  {
    slug: "sticky-story",
    title: "Sticky story",
    hint: "The picture on the right stays put and changes as each step passes the middle.",
    render: () =>
      container(
        <StickyStory
          steps={["Import", "Organise", "Share"].map((t) => ({
            title: t,
            body: `Step ${t.toLowerCase()}: one idea per screen while the picture changes beside it.`,
            visual: <Frame label={t} />,
          }))}
        />,
      ),
  },
  {
    slug: "horizontal",
    title: "Horizontal scroll section",
    hint: "Scrolling down moves the row of screens sideways, then the page carries on.",
    render: () => (
      <HorizontalScroll>
        {["One", "Two", "Three", "Four", "Five"].map((t) => (
          <div key={t} className="w-[min(80vw,640px)]">
            <Frame label={t} />
          </div>
        ))}
      </HorizontalScroll>
    ),
  },
  {
    slug: "mask",
    title: "Mask reveal",
    hint: "The panel opens out of a smaller rounded window as it arrives.",
    render: () =>
      container(
        <MaskReveal className="rounded-[var(--radius)]">
          <div className="grid h-[70vh] place-items-center bg-gradient-to-br from-primary to-chart-2 text-4xl font-bold text-primary-foreground">
            The big picture
          </div>
        </MaskReveal>,
      ),
  },
  {
    slug: "highlight",
    title: "Text that lights up as you read",
    hint: "The statement holds still in the middle while its words brighten one by one. Keep scrolling to light them all; it moves on once they're lit.",
    render: () =>
      container(
        <HighlightText
          pin
          className="font-heading text-4xl leading-tight font-semibold md:text-5xl"
          text="Most apps look the same because they start from the same defaults. drapeui gives yours a design of its own in one command, and keeps it readable, fast and yours."
        />,
      ),
  },
  {
    slug: "blur-words",
    title: "Words out of a blur",
    hint: "The same idea, but each word rises out of a blur instead of brightening.",
    render: () =>
      container(
        <HighlightText
          pin
          effect="blur"
          className="font-heading text-4xl leading-tight font-semibold md:text-5xl"
          text="Most apps look the same because they start from the same defaults. drapeui gives yours a design of its own in one command, and keeps it readable, fast and yours."
        />,
      ),
  },
  {
    slug: "header",
    title: "Shrinking header",
    hint: "After a little scroll the header tightens and gets a blurred background.",
    bare: true,
    render: () => (
      <div className="relative">
        <h1 className="sr-only">Shrinking header</h1>
        <ShrinkingHeader>
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
            <span className="font-heading font-bold">Acme</span>
            <nav className="flex gap-6 text-sm text-muted-foreground">
              <span>Product</span>
              <span>Pricing</span>
              <span>Docs</span>
            </nav>
          </div>
        </ShrinkingHeader>
        {container(<div className="h-[300vh] rounded-2xl bg-muted" />)}
      </div>
    ),
  },
  {
    slug: "section-color",
    title: "Background colour by section",
    hint: "The whole page changes colour as each section reaches the middle.",
    render: () => (
      <SectionColor
        sections={[
          {
            id: "a",
            colors: ["var(--background)", "var(--foreground)"],
            children: container(<h2 className="h-[60vh] text-4xl font-bold">Calm start</h2>),
          },
          {
            id: "b",
            colors: ["var(--primary)", "var(--primary-foreground)"],
            children: container(<h2 className="h-[60vh] text-4xl font-bold">The loud middle</h2>),
          },
          {
            id: "c",
            colors: ["var(--foreground)", "var(--background)"],
            children: container(<h2 className="h-[60vh] text-4xl font-bold">A dark finish</h2>),
          },
        ]}
      />
    ),
  },
  {
    slug: "scale",
    title: "Scroll-linked scale and tilt",
    hint: "The screen starts tilted back and lifts to face you.",
    render: () =>
      container(
        <ScrollScale>
          <Frame />
        </ScrollScale>,
      ),
  },
  {
    slug: "counter",
    title: "Scroll-linked number",
    hint: "The numbers climb as you scroll, and run back if you scroll up.",
    render: () =>
      container(
        <div className="grid gap-8 text-center md:grid-cols-3">
          <div>
            <ScrollCounter value={4200} suffix="+" className="font-heading text-5xl font-bold" />
            <p className="text-muted-foreground">teams</p>
          </div>
          <div>
            <ScrollCounter value={99} suffix="%" className="font-heading text-5xl font-bold" />
            <p className="text-muted-foreground">uptime</p>
          </div>
          <div>
            <ScrollCounter value={130} className="font-heading text-5xl font-bold" />
            <p className="text-muted-foreground">designs</p>
          </div>
        </div>,
      ),
  },
  {
    slug: "side-in",
    title: "In from the sides",
    hint: "Pictures and shapes slide in from the left and right edges and straighten as they land.",
    render: () =>
      container(
        // overflow-x: clip keeps the pieces that start off screen from widening the page.
        // Not overflow: hidden, which would make this a scroll container and freeze them.
        <div className="space-y-32 overflow-x-clip">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <SideIn from="left">
              <Frame label="Plan" />
            </SideIn>
            <SideIn from="right" turn="0deg" distance="20vw">
              <h3 className="font-heading text-3xl font-bold">Plan the week</h3>
              <p className="mt-2 text-muted-foreground">One board for everything that ships.</p>
            </SideIn>
          </div>
          <div className="grid items-center gap-10 md:grid-cols-2">
            <SideIn from="left" turn="0deg" distance="20vw">
              <h3 className="font-heading text-3xl font-bold">Ship it</h3>
              <p className="mt-2 text-muted-foreground">Releases go out on their own.</p>
            </SideIn>
            <SideIn from="right">
              <Frame label="Ship" />
            </SideIn>
          </div>
          <div className="flex justify-between">
            <SideIn from="left" turn="-30deg">
              <div className="size-24 rounded-3xl bg-chart-2" />
            </SideIn>
            <SideIn from="right" turn="45deg">
              <div className="size-24 rounded-full bg-chart-3" />
            </SideIn>
          </div>
        </div>,
      ),
  },
  {
    slug: "mascot",
    title: "Mascot peeking in",
    hint: "In each section a character peeks in from an edge as the section arrives, and ducks back out as it leaves.",
    render: () => (
      <div className="mx-auto max-w-5xl space-y-16 px-6 py-24">
        {(["bottom", "right", "left"] as const).map((from) => (
          <MascotPeek
            key={from}
            from={from}
            tuck={from === "bottom" ? "20%" : "35%"}
            mascot={<Mascot className="w-40" />}
            className="h-[70vh] rounded-2xl bg-muted"
          >
            <div className="p-10">
              <p className="text-sm font-medium text-primary">from the {from}</p>
              <h3 className="mt-2 font-heading text-3xl font-bold">Say hello</h3>
            </div>
          </MascotPeek>
        ))}
      </div>
    ),
  },
  {
    slug: "smart-header",
    title: "Header that hides and comes back",
    hint: "Scroll down: the header slides away. Scroll up even a little: it comes right back.",
    bare: true,
    render: () => (
      <div>
        <SmartHeader>
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <span className="font-heading font-bold">Acme</span>
            <nav className="flex gap-6 text-sm text-muted-foreground">
              <a href="#product">Product</a>
              <a href="#pricing">Pricing</a>
              <a href="#docs">Docs</a>
            </nav>
          </div>
        </SmartHeader>
        {container(
          <div className="space-y-6">
            <h1 className="font-heading text-5xl font-bold">Header that hides and comes back</h1>
            <p className="text-muted-foreground">
              Scroll down: the header slides away. Scroll up even a little: it comes right back.
            </p>
            {Array.from({ length: 6 }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: filler blocks
              <div key={i} className="h-[50vh] rounded-2xl bg-muted" />
            ))}
          </div>,
        )}
      </div>
    ),
  },
  {
    slug: "stack",
    title: "Cards that stack up",
    hint: "Each card pins near the top and the next slides over it; the ones underneath shrink back a little.",
    render: () =>
      container(
        <StackCards>
          {[
            ["Import", "bg-primary text-primary-foreground"],
            ["Organise", "bg-chart-2 text-primary-foreground"],
            ["Share", "bg-foreground text-background"],
            ["Grow", "bg-card text-card-foreground border"],
          ].map(([t, c]) => (
            <div key={t} className={`grid h-[60vh] rounded-3xl p-10 shadow-xl ${c}`}>
              <h3 className="font-heading text-4xl font-bold">{t}</h3>
              <p className="self-end opacity-80">One step of the story on each card.</p>
            </div>
          ))}
        </StackCards>,
      ),
  },
  {
    slug: "draw",
    title: "A line that draws itself",
    hint: "The line between the milestones draws as you scroll, its tip level with the middle of the screen.",
    render: () =>
      container(
        <div className="relative">
          <DrawPath
            viewBox="0 0 100 400"
            d="M50 0 C 90 50, 90 90, 50 130 S 10 220, 50 260 S 90 350, 50 400"
            width={4}
            className="absolute inset-0 size-full text-primary"
          />
          <ol className="relative space-y-[40vh] py-[10vh]">
            {["Idea", "First version", "Launch", "A thousand teams"].map((t, i) => (
              <li key={t} className={`flex ${i % 2 ? "justify-end" : ""}`}>
                <div className="w-[40%] rounded-2xl border bg-card p-6 shadow-sm">
                  <p className="text-sm text-muted-foreground">Step {i + 1}</p>
                  <h3 className="font-heading text-xl font-semibold">{t}</h3>
                </div>
              </li>
            ))}
          </ol>
        </div>,
      ),
  },
  {
    slug: "rows",
    title: "Rows that slide with the scroll",
    hint: "Big rows of words slide sideways in opposite directions, but only while you scroll.",
    render: () => (
      <div className="py-24">
        <ScrollRows
          rows={["Design that feels like yours", "Fast, readable, accessible", "One command away"]}
          rowClassName="font-heading text-6xl font-bold md:text-8xl"
          className="space-y-4"
        />
      </div>
    ),
  },
  {
    slug: "back-to-top",
    title: "Back to top with a progress ring",
    hint: "After a screen of scrolling a round button appears bottom right; its ring fills as you read. Click it.",
    render: () => (
      <>
        <BackToTop />
        {container(
          <article className="space-y-6">
            {Array.from({ length: 14 }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: filler paragraphs
              <p key={i} className="text-muted-foreground">
                A long page needs a quick way home. This paragraph is filler so there is something
                to scroll through while the ring around the button fills.
              </p>
            ))}
          </article>,
        )}
      </>
    ),
  },
  {
    slug: "snap",
    title: "Snap sections",
    hint: "Stop scrolling between two sections: the page settles onto the nearest one.",
    bare: true,
    render: () => (
      <SnapSections>
        {["Hello", "Features", "Pricing", "Contact"].map((t, i) => (
          <section key={t} className={`grid place-items-center ${i % 2 ? "bg-muted" : ""}`}>
            {i ? (
              <h2 className="font-heading text-5xl font-bold">{t}</h2>
            ) : (
              <h1 className="font-heading text-5xl font-bold">{t}</h1>
            )}
          </section>
        ))}
      </SnapSections>
    ),
  },
];
