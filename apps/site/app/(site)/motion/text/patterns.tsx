import type { ReactNode } from "react";
import { Annotate } from "@/components/motion/annotate";
import { CountUp } from "@/components/motion/count-up";
import { GradientText } from "@/components/motion/gradient-text";
import { Marquee } from "@/components/motion/marquee";
import { OutlineFill } from "@/components/motion/outline-fill";
import { PlaceholderCycle } from "@/components/motion/placeholder-cycle";
import { PressStretch } from "@/components/motion/press-stretch";
import { ReadMore } from "@/components/motion/read-more";
import { RotatingWords } from "@/components/motion/rotating-words";
import { Scramble } from "@/components/motion/scramble";
import { ScrollRead } from "@/components/motion/scroll-read";
import { Shine } from "@/components/motion/shine";
import { SplitReveal } from "@/components/motion/split-reveal";
import { Typewriter } from "@/components/motion/typewriter";
import { WaveLetters } from "@/components/motion/wave-letters";
import { WeightWave } from "@/components/motion/weight-wave";
import { WordTicker } from "@/components/motion/word-ticker";
import {
  ANSWER,
  BendWordDemo,
  CounterDemo,
  FlapBoardDemo,
  HighlightLinesDemo,
  MorphDemo,
  PriceDemo,
  ScatterDemo,
  ShiftingWordsBad,
  StreamDemo,
  TypeChipsDemo,
} from "./demos";

export interface TextPattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

// minmax(0, 1fr): a wide child (a marquee track) can't stretch the column past the page.
const stage = (children: ReactNode, align = "content-center") => (
  <section
    className={`mx-auto grid min-h-[70vh] max-w-4xl grid-cols-[minmax(0,1fr)] ${align} justify-items-center gap-8 px-6 py-16`}
  >
    {children}
  </section>
);

const h = "font-heading text-5xl font-bold tracking-tight";
const LOGOS = ["Northwind", "Acme", "Globex", "Initech", "Umbrella", "Hooli", "Stark", "Wayne"];

const TEAM = [
  { name: "Selin Aydın", role: "Type and layout" },
  { name: "Mateo Ruiz", role: "Motion" },
  { name: "Ines Kowal", role: "Research" },
];

const ESSAY = [
  "The studio is quietest at eight in the morning, before the kettle and the first call. That is when most of the real decisions get made: which screen to cut, which word to keep, which animation is doing a job and which one is only showing off.",
  "We used to argue about motion as if it were decoration. A fade here, a bounce there, added at the end when the build was nearly done. It always felt bolted on, because it was. Nobody could say why a panel took four hundred milliseconds instead of two hundred.",
  "Now we start with timing the way we start with type. Three durations, three curves, written down before the first component exists. A calm product gets slow, soft easing. A playful one gets a little overshoot. The rest follows.",
  "The surprising part is how much less motion we ship. When every movement has to answer for itself, most of them quietly leave. What remains is small: a menu that grows from its button, a list that settles, a number that rolls. You notice it only when it is gone.",
];

export const TEXTS: TextPattern[] = [
  {
    slug: "split-words",
    title: "Rises word by word",
    hint: "Reload the page: the headline rises into place one word after another, with a soft blur.",
    render: () =>
      stage(
        <div data-probe data-text="Ship the idea, not the boilerplate">
          <SplitReveal text="Ship the idea, not the boilerplate" className={`${h} text-center`} />
        </div>,
      ),
  },
  {
    slug: "split-letters",
    title: "Rises letter by letter",
    hint: "Reload: each letter of the short word rises in turn. Only for a word or two.",
    render: () =>
      stage(
        <div data-probe data-text="Hello">
          <SplitReveal text="Hello" by="letter" className="font-heading text-8xl font-bold" />
        </div>,
      ),
  },
  {
    slug: "typewriter",
    title: "Typed out",
    hint: "Watch the line: it types out behind a caret, deletes, and types the next. The space for the longest line is held from the start.",
    render: () =>
      stage(
        <p
          data-probe
          data-text="Build a landing page, Build a dashboard, Build a portfolio"
          className={`${h} text-center`}
        >
          <Typewriter
            lines={["Build a landing page", "Build a dashboard", "Build a portfolio"]}
            loop
          />
        </p>,
      ),
  },
  {
    slug: "scramble",
    title: "Decodes from glyphs",
    hint: "Reload: the title resolves from random characters, left to right. Rest on the second one to replay it.",
    render: () =>
      stage(
        <div className="grid justify-items-center gap-6">
          <p data-probe data-text="SYSTEM ONLINE" className="font-mono text-5xl font-bold">
            <Scramble text="SYSTEM ONLINE" />
          </p>
          <p className="font-mono text-xl text-muted-foreground">
            <Scramble text="Rest on me to decode again" trigger="hover" />
          </p>
        </div>,
      ),
  },
  {
    slug: "rotating-words",
    title: "One word that changes",
    hint: "Watch the coloured word: it swaps for the next, sliding up, and the gap eases to the new word's width, so a short word like “you” doesn't sit in empty space.",
    render: () =>
      stage(
        <p
          data-probe
          data-text="Interfaces for designers who care how things feel."
          className={`${h} max-w-2xl text-center leading-tight`}
        >
          Interfaces for{" "}
          <RotatingWords
            words={["designers", "founders", "small teams", "you"]}
            className="text-primary"
            align="center"
          />{" "}
          who care how things feel.
        </p>,
      ),
  },
  {
    slug: "shine",
    title: "Light passes over",
    hint: "Watch the headline: a band of light crosses the letters every few seconds. Nothing moves; only the paint.",
    render: () =>
      stage(
        <p data-probe data-text="Introducing Drape 2" className={h}>
          <Shine loop>Introducing Drape 2</Shine>
        </p>,
      ),
  },
  {
    slug: "gradient",
    title: "Colours drift through",
    hint: "Watch the word: the theme's colours drift slowly through the letters.",
    render: () =>
      stage(
        <p
          data-probe
          data-text="Design that moves"
          className="font-heading text-6xl font-bold tracking-tight"
        >
          Design that{" "}
          <GradientText className="[--gt-a:oklch(0.62_0.22_290)] [--gt-b:oklch(0.7_0.19_20)] [--gt-c:oklch(0.72_0.16_60)]">
            moves
          </GradientText>
        </p>,
      ),
  },
  {
    slug: "count-up",
    title: "Counts up once",
    hint: "Scroll down to the numbers: each counts up to its value the first time it's seen, without moving anything around it.",
    render: () => (
      <section className="mx-auto max-w-4xl px-6 pb-[60vh] pt-[80vh]">
        <div className="grid grid-cols-2 gap-8 text-center">
          <p data-probe data-text="12,480 sites">
            <CountUp value={12480} className="block font-heading text-5xl font-bold" /> sites
          </p>
          <p>
            <CountUp value={98} suffix="%" className="block font-heading text-5xl font-bold" /> kept
            their design
          </p>
        </div>
      </section>
    ),
  },
  {
    slug: "number-roll",
    title: "Digits roll to the new price",
    hint: "Switch between Monthly and Yearly: each digit rolls to its new value like an odometer. When the price gains a digit, the new one opens its own space and rolls in, so the line widens smoothly instead of jumping.",
    render: () => stage(<PriceDemo />),
  },
  {
    slug: "live-counter",
    title: "A live total ticks up",
    hint: "Watch the number: every couple of seconds it goes up, and only the digits that change roll.",
    render: () => stage(<CounterDemo />),
  },
  {
    slug: "stream",
    title: "Streams in like an AI answer",
    hint: "Watch the answer arrive a few words at a time, each fading out of a blur, with a dot at the end while it's coming. Ask again replays it. Nothing sits under the answer, so nothing gets pushed down as it grows.",
    render: () => stage(<StreamDemo />, "content-start"),
  },
  {
    slug: "morph",
    title: "Label morphs to the next",
    hint: "Press each button: letters the two labels share glide to their new places, the rest fade, and the button eases to its new width.",
    render: () => stage(<MorphDemo />),
  },
  {
    slug: "annotate",
    title: "Marked by hand",
    hint: "Scroll the paragraph into view: an underline, a circle, a highlighter stroke and a strike draw in one after another, like a pen.",
    render: () => (
      <section className="mx-auto max-w-3xl px-6 pb-[50vh] pt-[75vh]">
        <p
          data-probe
          data-text="Most sites move everything at once. Good motion moves one thing at a time, says why, and gets out of the way."
          className="text-3xl leading-relaxed"
        >
          Most sites move <Annotate type="strike">everything</Annotate> at once. Good motion moves{" "}
          <Annotate type="underline" delay={500}>
            one thing
          </Annotate>{" "}
          at a time, says{" "}
          <Annotate type="circle" delay={1000}>
            why
          </Annotate>
          , and{" "}
          <Annotate type="highlight" delay={1600}>
            gets out of the way
          </Annotate>
          .
        </p>
      </section>
    ),
  },
  {
    slug: "weight-wave",
    title: "Letters swell toward the pointer",
    hint: "Move the pointer along the word: the letters near it turn heavy, falling off to either side, and the word never changes width.",
    render: () =>
      stage(
        <p
          data-probe
          data-text="Variable"
          className="font-heading text-6xl tracking-tight sm:text-8xl"
        >
          <WeightWave text="Variable" />
        </p>,
      ),
  },
  {
    slug: "outline-fill",
    title: "Big link fills in",
    hint: "Rest on each word, or Tab to it: the outline fills with colour from the left, and runs back when you leave.",
    render: () =>
      stage(
        <nav
          aria-label="Footer"
          className="grid justify-items-start gap-2 font-heading text-7xl font-bold uppercase tracking-tight"
        >
          <OutlineFill data-probe href="#work">
            Work
          </OutlineFill>
          <OutlineFill href="#studio">Studio</OutlineFill>
          <OutlineFill href="#contact">Contact</OutlineFill>
        </nav>,
      ),
  },
  {
    slug: "marquee",
    title: "A row that scrolls by",
    hint: "Watch the names drift sideways forever. Rest on them, Tab into them, or press the pause button and they stop.",
    render: () =>
      stage(
        <div data-probe className="w-full">
          <Marquee label="customer names">
            {LOGOS.map((l) => (
              <span key={l} className="font-heading text-3xl font-bold text-muted-foreground">
                {l}
              </span>
            ))}
          </Marquee>
        </div>,
      ),
  },
  {
    slug: "placeholder",
    title: "Hints that change in a search",
    hint: "Watch the empty search field: its examples roll up one after another. Type something and they stop.",
    render: () =>
      stage(
        <div data-probe className="w-full max-w-md">
          <PlaceholderCycle
            label="Search the docs"
            hints={[
              "Try “motion tokens”",
              "Try “reduced motion”",
              "Try “button press”",
              "Try “page transitions”",
            ]}
            type="search"
            className="h-12 w-full rounded-xl border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>,
      ),
  },
  {
    slug: "read-more",
    title: "Read more opens smoothly",
    hint: "Press Read more: the text opens smoothly to its full height; Show less closes it. All of it is in the page the whole time.",
    render: () =>
      stage(
        <div data-probe className="max-w-xl">
          <ReadMore lines={3}>
            <p className="text-lg leading-relaxed">{ANSWER}</p>
            <p className="mt-4 text-lg leading-relaxed">
              Because the tokens come from the design, changing the brand changes the motion too.
              Nobody has to hunt for durations scattered across a hundred components.
            </p>
          </ReadMore>
        </div>,
        "content-start",
      ),
  },
  {
    slug: "long-typewriter",
    title: "Typing a whole paragraph (anti-pattern)",
    hint: "Try to read the paragraph: it types out a character at a time, so you wait for every word, and it never gets faster.",
    render: () =>
      stage(
        <p data-probe data-text={ANSWER} className="max-w-2xl text-lg leading-relaxed">
          <Typewriter lines={[ANSWER]} speed={40} />
        </p>,
      ),
  },
  {
    slug: "shifting-words",
    title: "A word that pushes the line (anti-pattern)",
    hint: "Watch the sentence: every time the coloured word changes, the rest of the line jumps to make room. Compare with One word that changes.",
    render: () => stage(<ShiftingWordsBad />),
  },
  {
    slug: "letters-read",
    title: "Letters read one by one (anti-pattern)",
    hint: "Looks the same as Rises letter by letter, but each letter is its own element with nothing else: a screen reader can read it out as separate letters.",
    render: () =>
      stage(
        <h2 data-probe data-text="Hello" className="font-heading text-8xl font-bold">
          <style>{"@keyframes lab-rise{from{opacity:0;transform:translateY(0.4em)}}"}</style>
          {Array.from("Hello").map((c, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed word
              key={i}
              className="inline-block"
              style={{ animation: `lab-rise 420ms ${i * 60}ms both` }}
            >
              {c}
            </span>
          ))}
        </h2>,
      ),
  },
  {
    slug: "split-flap",
    title: "Board that flips to new words",
    hint: "Watch the departures board, or press Next departures: every cell flips through a few letters before landing, the top half falling over the bottom, and the change ripples across each row from the left.",
    render: () => stage(<FlapBoardDemo />),
  },
  {
    slug: "highlight-lines",
    title: "Highlighter blocks behind each line",
    hint: "Press Replay: a solid block wipes in from the left behind each line, one after another, and the words settle onto it just behind the wipe. The line breaks are set by hand, not by the browser.",
    render: () => stage(<HighlightLinesDemo />),
  },
  {
    slug: "wave-letters",
    title: "Letters ride a wave on hover",
    hint: "Rest on a name, or Tab to it: its letters bob on a wave that runs through the word. Leave and the wave calms down instead of snapping flat.",
    render: () =>
      stage(
        <div
          data-probe
          data-text="Selin Aydın"
          className="grid w-full max-w-xl gap-1 overflow-hidden rounded-3xl bg-[oklch(0.6_0.19_25)] p-4 text-[oklch(0.98_0.01_25)] sm:p-8"
        >
          {TEAM.map((m) => (
            <a
              key={m.name}
              href={`#${m.name.split(" ")[0].toLowerCase()}`}
              className="flex flex-wrap items-baseline justify-between gap-x-4 rounded-xl px-3 py-3 outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <WaveLetters text={m.name} className="font-serif text-4xl sm:text-5xl" />
              <span className="text-sm opacity-80">{m.role}</span>
            </a>
          ))}
        </div>,
      ),
  },
  {
    slug: "read-fade",
    title: "Words brighten as you read",
    hint: "Scroll inside the box: words below the reading line are faint and brighten as they rise to it, and lines that scroll past the top dim again, so your eye stays on the band you're reading.",
    render: () =>
      stage(
        <div data-probe className="w-full max-w-xl">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Notes from the studio · 3 min read
          </p>
          <ScrollRead
            label="Notes from the studio"
            paragraphs={ESSAY}
            className="h-80 rounded-2xl border bg-card px-6 pb-40 text-lg leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-xl [&_p+p]:mt-5 [&_p:first-child]:pt-6"
          />
        </div>,
        "content-start",
      ),
  },
  {
    slug: "bend",
    title: "A word that bends in 3D",
    hint: "Move the mouse over the word: the letters away from the pointer curl back like a strip of paper, one way above the middle and the other below. On a phone, press Curl it.",
    render: () => stage(<BendWordDemo />),
  },
  {
    slug: "press-stretch",
    title: "Squashes while you hold it",
    hint: "Press and hold the button, or hold Space on it: the letters turn heavy and squat, starting under your finger and spreading out. Let go and they spring back past their shape and settle. The button never changes size.",
    render: () =>
      stage(
        <div className="grid justify-items-center gap-4 text-center">
          <PressStretch
            data-probe
            text="Hold me"
            className="rounded-full bg-primary px-10 py-5 font-heading text-5xl tracking-tight text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring/50 sm:px-14 sm:text-7xl"
          />
          <p className="text-sm text-muted-foreground">
            Press and hold. Let go to watch it spring.
          </p>
        </div>,
      ),
  },
  {
    slug: "scatter",
    title: "Letters scatter and come back",
    hint: "Rest on the big word, or press Scatter: each letter flies off on its own path, spinning a little, and drops back into place a beat later.",
    render: () => stage(<ScatterDemo />),
  },
  {
    slug: "word-ticker",
    title: "A tape of words that ticks along",
    hint: "Watch the words on the right: they tick up one at a time like a reel, with the one before and after showing faintly and the edges fading out. Rest on it and it holds.",
    render: () =>
      stage(
        <p
          data-probe
          data-text="Send invoices to clients"
          className="flex flex-wrap items-center justify-center gap-x-4 font-heading text-3xl font-bold tracking-tight sm:text-5xl"
        >
          <span>Send invoices to</span>
          <WordTicker
            words={["clients", "tenants", "suppliers", "your accountant", "the studio"]}
            className="text-primary"
          />
        </p>,
      ),
  },
  {
    slug: "type-chips",
    title: "Chips pop into a typed sentence",
    hint: "Watch the bio type itself out: when the typing reaches a company, a person, a file or a date, a chip pops in whole with a small spring. Type again replays it; the lines never reflow.",
    render: () => stage(<TypeChipsDemo />),
  },
];
