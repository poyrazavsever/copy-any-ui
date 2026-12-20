"use client";

import { RotateCcw, Star } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { ArcDial, compassPoint } from "@/components/motion/arc-dial";
import { CompareSlider } from "@/components/motion/compare-slider";
import { Coverflow } from "@/components/motion/coverflow";
import { CycleStack } from "@/components/motion/cycle-stack";
import { DragCarousel } from "@/components/motion/drag-carousel";
import { PageFlip } from "@/components/motion/page-flip";
import { RangeHistogram } from "@/components/motion/range-histogram";
import { RulerSlider } from "@/components/motion/ruler-slider";
import { Slideshow, type SlideTransition } from "@/components/motion/slideshow";
import { StepSlider } from "@/components/motion/step-slider";
import { Cover, SCENES, Scene } from "./art";

const shell = "mx-auto grid w-full min-w-0 rounded-2xl border";
const card = `${shell} bg-card text-card-foreground`;

/* ───────────────────────── Image slider with switchable transition ───────────────────────── */

export function TransitionSliderDemo() {
  const [fx, setFx] = useState<SlideTransition>("slide");
  const slides = SCENES.map((s) => ({
    id: s.kind,
    label: s.place,
    content: (
      <figure className="relative">
        <Scene kind={s.kind} />
        <figcaption className="absolute top-3 left-3 rounded-md bg-black/40 px-2.5 py-1.5 text-white backdrop-blur">
          <span className="block text-sm font-semibold">{s.place}</span>
          <span className="block text-xs opacity-80">{s.note}</span>
        </figcaption>
      </figure>
    ),
  }));
  return (
    <div className={`${card} max-w-3xl gap-4 p-4 sm:p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium">Transition</p>
        <div className="flex rounded-full bg-muted p-1 text-sm">
          {(["slide", "fade", "scale"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={fx === k}
              onClick={() => setFx(k)}
              className={`rounded-full px-3.5 py-1 capitalize transition-colors ${fx === k ? "bg-background font-medium text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      <Slideshow
        slides={slides}
        label="Places, a photo series"
        transition={fx}
        className="aspect-[4/3] overflow-hidden rounded-xl sm:aspect-[16/9]"
      />
    </div>
  );
}

/* ───────────────────────── Stacked postcards ───────────────────────── */

const POSTCARDS = [
  {
    kind: "harbour",
    from: "Ines",
    to: "Calder Bay",
    msg: "Boats in by six, chips on the wall. You'd hate the gulls.",
  },
  {
    kind: "ridge",
    from: "Tomás",
    to: "Ostra Ridge",
    msg: "Made the top before the cloud came in. Legs gone.",
  },
  {
    kind: "dunes",
    from: "Maren",
    to: "Saltmark",
    msg: "Sand in every pocket. The road just ends at the sea.",
  },
  {
    kind: "city",
    from: "Joel",
    to: "Merrow",
    msg: "Found the bookshop open till midnight. Bought too many.",
  },
  { kind: "meadow", from: "Aiko", to: "Hollin", msg: "Picnic, nap, more picnic. Back Sunday." },
] as const;

export function CardStackDemo() {
  return (
    <div className={`${card} max-w-md gap-2 p-5 sm:p-6`}>
      <p className="text-sm font-medium">Postcards</p>
      <p className="text-xs text-muted-foreground">
        Drag or flick the top card. It goes to the back of the pile.
      </p>
      <div className="mt-4">
        <CycleStack
          label="Postcards"
          cards={POSTCARDS.map((p) => ({
            id: p.kind,
            label: `From ${p.from}, ${p.to}`,
            content: (
              <article className="overflow-hidden rounded-xl border bg-[#fbf8f1] text-[#2b2620] shadow-[0_14px_30px_-16px_rgb(0_0_0/0.45)] dark:border-white/10">
                <div className="aspect-[3/2]">
                  <Scene kind={p.kind} />
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-3 p-4">
                  <p className="font-serif text-[0.95rem] leading-snug italic">
                    {p.msg}
                    <span className="mt-1 block text-sm not-italic">— {p.from}</span>
                  </p>
                  <span className="grid h-12 w-10 place-items-center rounded-sm border-2 border-dashed border-[#c8643b]/60 text-[10px] font-semibold text-[#c8643b]">
                    42p
                  </span>
                </div>
              </article>
            ),
          }))}
          back={(fn) => (
            <button
              type="button"
              onClick={fn}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors hover:bg-muted"
            >
              <RotateCcw className="size-3.5" /> Back one
            </button>
          )}
        />
      </div>
    </div>
  );
}

/* ───────────────────────── Coverflow of record sleeves ───────────────────────── */

const ALBUMS = [
  {
    title: "Low Tide Hours",
    artist: "The Marram Set",
    bg: "#1f3b4d",
    fg: "#f2d49b",
    shape: "wave",
    year: 2024,
    tracks: 9,
  },
  {
    title: "Paper Weather",
    artist: "Ottilie Crane",
    bg: "#e9ddc7",
    fg: "#b3402a",
    shape: "circles",
    year: 2023,
    tracks: 11,
  },
  {
    title: "Night Bus Hymns",
    artist: "Fennick",
    bg: "#15151c",
    fg: "#ff8a3d",
    shape: "stripes",
    year: 2025,
    tracks: 8,
  },
  {
    title: "Cloister",
    artist: "Harlow & Vane",
    bg: "#7a2e3a",
    fg: "#f6e7d3",
    shape: "arch",
    year: 2022,
    tracks: 10,
  },
  {
    title: "Small Rooms",
    artist: "June Okafor",
    bg: "#d9e4d0",
    fg: "#2f4a35",
    shape: "grid",
    year: 2024,
    tracks: 12,
  },
  {
    title: "Brightwater",
    artist: "Sable Coast",
    bg: "#f0b64e",
    fg: "#3a2410",
    shape: "sun",
    year: 2025,
    tracks: 7,
  },
  {
    title: "Second Draft",
    artist: "Ellis Moor",
    bg: "#2c2a4a",
    fg: "#bfb6ff",
    shape: "circles",
    year: 2021,
    tracks: 10,
  },
] as const;

export function CoverflowDemo() {
  return (
    <div
      className={`${shell} max-w-3xl gap-2 overflow-hidden border-neutral-800 bg-neutral-950 p-4 text-neutral-100 sm:p-6`}
    >
      <p className="text-sm font-medium">Recently added</p>
      <Coverflow
        label="Albums"
        initial={3}
        items={ALBUMS.map((a) => ({
          id: a.title,
          label: `${a.title} by ${a.artist}`,
          caption: (
            <>
              <p className="font-medium">{a.title}</p>
              <p className="text-sm text-neutral-400">
                {a.artist} · {a.year} · {a.tracks} tracks
              </p>
            </>
          ),
          content: <Cover title={a.title} artist={a.artist} bg={a.bg} fg={a.fg} shape={a.shape} />,
        }))}
        className="[&_.drape-flow]:[--flow-w:40%] sm:[&_.drape-flow]:[--flow-w:30%]"
      />
    </div>
  );
}

/* ───────────────────────── Page-flip field journal ───────────────────────── */

const paper = "relative size-full bg-[#f6f1e6] text-[#2d2a24] dark:bg-[#ece5d6]";
const pageText = "text-[clamp(7px,1.75cqw,13px)] leading-relaxed";

function JournalPage({ children, n }: { children: React.ReactNode; n?: number }) {
  return (
    <div className={`${paper} flex flex-col p-[6%]`}>
      {children}
      {n !== undefined && (
        <span className="mt-auto pt-2 text-center text-[clamp(6px,1.3cqw,10px)] opacity-50">
          {n}
        </span>
      )}
    </div>
  );
}

export function PageFlipDemo() {
  const pages = [
    <div
      key="0"
      className={`${paper} grid place-content-center gap-1 bg-[#2f4a3a] p-[8%] text-center text-[#efe6d2] dark:bg-[#2f4a3a]`}
    >
      <p className="text-[clamp(7px,1.5cqw,11px)] tracking-[0.25em] uppercase opacity-70">
        Field notes
      </p>
      <p className="font-serif text-[clamp(14px,4.4cqw,34px)] leading-tight">Ostra Ridge</p>
      <p className="text-[clamp(7px,1.6cqw,12px)] opacity-70">Two days in October</p>
    </div>,
    <JournalPage key="1" n={1}>
      <div className="aspect-[4/3] overflow-hidden rounded-sm">
        <Scene kind="ridge" />
      </div>
      <p className={`${pageText} mt-[5%] font-serif italic`}>
        Day 1 — the north trail from Larch Gate.
      </p>
    </JournalPage>,
    <JournalPage key="2" n={2}>
      <p className={`${pageText} font-serif`}>
        Left the car at Larch Gate at 7:40. Frost on the bridge rails, the stream louder than
        expected after Tuesday&apos;s rain. The first climb is steep but short; past the sheepfold
        the path levels and you can see all three summits.
      </p>
      <p className={`${pageText} mt-[4%] font-serif`}>
        Lunch at the cairn, 12:15. Wind from the west, cold hands.
      </p>
    </JournalPage>,
    <JournalPage key="3" n={3}>
      <p className={`${pageText} mb-[4%] font-medium`}>Route, day 1</p>
      <svg viewBox="0 0 200 150" className="w-full" aria-hidden>
        <rect width="200" height="150" fill="#ebe3d0" />
        <path
          d="M10 120 C40 90 60 100 80 70 S130 40 150 50 S185 30 190 20"
          fill="none"
          stroke="#2d2a24"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <path
          d="M0 40 C50 60 80 20 130 30 S190 70 200 60"
          fill="none"
          stroke="#7aa0b8"
          strokeWidth="3"
          opacity="0.7"
        />
        {[
          [10, 120, "Larch Gate"],
          [80, 70, "Sheepfold"],
          [150, 50, "Cairn"],
        ].map(([x, y, t]) => (
          <g key={t as string}>
            <circle cx={x} cy={y} r="3" fill="#b3402a" />
            <text x={(x as number) + 5} y={(y as number) + 12} fontSize="8" fill="#2d2a24">
              {t}
            </text>
          </g>
        ))}
      </svg>
      <p className={`${pageText} mt-[4%] opacity-70`}>11.2 km · 640 m up</p>
    </JournalPage>,
    <JournalPage key="4" n={4}>
      <p className={`${pageText} mb-[3%] font-medium`}>Packed</p>
      <ul className={`${pageText} grid gap-[2%]`}>
        {[
          "Two thermoses (one was enough)",
          "Spare socks",
          "Map 1:25k, sheet 7",
          "Headtorch",
          "Oat bars ×6",
          "Blister plasters",
        ].map((t) => (
          <li key={t} className="flex gap-2">
            <span aria-hidden>☐</span>
            {t}
          </li>
        ))}
      </ul>
    </JournalPage>,
    <JournalPage key="5" n={5}>
      <div className="aspect-[4/3] overflow-hidden rounded-sm">
        <Scene kind="tarn" />
      </div>
      <p className={`${pageText} mt-[5%] font-serif italic`}>
        Day 2 — Greyhowe Tarn at first light, flat calm.
      </p>
    </JournalPage>,
    <JournalPage key="6" n={6}>
      <p className={`${pageText} font-serif`}>
        Back at the gate by 16:10. 23.4 km over the two days, 1,180 m up. Next time: start from the
        south side and camp by the tarn.
      </p>
    </JournalPage>,
    <div
      key="7"
      className={`${paper} grid place-content-center bg-[#2f4a3a] p-[8%] text-center text-[#efe6d2] dark:bg-[#2f4a3a]`}
    >
      <p className="font-serif text-[clamp(9px,2.2cqw,16px)] italic opacity-80">
        Next: the coast path, in spring.
      </p>
    </div>,
  ];
  return (
    <div className={`${card} max-w-3xl gap-4 p-4 sm:p-6`}>
      <PageFlip
        pages={pages}
        label="Field journal"
        className="[&_.drape-book]:shadow-[0_24px_50px_-24px_rgb(0_0_0/0.45)]"
      />
    </div>
  );
}

/* ───────────────────────── Full-page wipe sections ───────────────────────── */

const SECTIONS = [
  {
    n: "01",
    word: "Clay",
    line: "Dug from the river bank at Hethel, wedged by hand.",
    bg: "#c8643b",
    fg: "#fbefe2",
    shape: "M40 100 C40 40 160 40 160 100 C160 160 40 160 40 100 Z",
  },
  {
    n: "02",
    word: "Glaze",
    line: "Ash and feldspar, mixed in batches of twelve.",
    bg: "#1f4e5f",
    fg: "#e6f1ef",
    shape: "M60 30 H140 L150 170 H50 Z",
  },
  {
    n: "03",
    word: "Fire",
    line: "Thirty hours in the wood kiln, 1,280 °C at the peak.",
    bg: "#2a1c15",
    fg: "#ffb36b",
    shape: "M100 20 C150 80 160 120 140 160 C120 190 80 190 60 160 C40 120 50 80 100 20 Z",
  },
  {
    n: "04",
    word: "Table",
    line: "Plates, bowls and cups for everyday use.",
    bg: "#ece4d2",
    fg: "#2b2620",
    shape: "M20 120 H180 V136 H20 Z M60 70 a40 40 0 0 1 80 0 V120 H60 Z",
  },
];

export function FullPageDemo() {
  return (
    <div className="mx-auto w-full max-w-4xl min-w-0">
      <Slideshow
        label="Fieldwork Studio, how a plate is made"
        transition="wipe"
        className="h-[26rem] overflow-hidden rounded-2xl sm:h-[30rem]"
        slides={SECTIONS.map((s, i) => ({
          id: s.n,
          label: s.word,
          content: (
            <div
              className="relative grid size-full content-between overflow-hidden p-6 sm:p-10"
              style={{ background: s.bg, color: s.fg }}
            >
              <svg
                viewBox="0 0 200 200"
                className="absolute -right-10 -bottom-10 size-64 opacity-25 sm:size-96"
                aria-hidden
              >
                <path d={s.shape} fill="currentColor" />
              </svg>
              <div className="relative flex items-center justify-between text-xs tracking-[0.2em] uppercase">
                <span data-rise>Fieldwork Studio</span>
                <span data-rise style={{ "--rise-i": 1 } as CSSProperties}>
                  {s.n} / 04
                </span>
              </div>
              <div className="relative">
                <p
                  data-rise
                  className="font-mono text-sm opacity-70"
                  style={{ "--rise-i": 1 } as CSSProperties}
                >
                  Step {s.n}
                </p>
                <h3
                  data-rise
                  className="font-heading text-[clamp(3.5rem,16vw,9rem)] leading-[0.9] font-bold tracking-tight"
                  style={{ "--rise-i": 2 } as CSSProperties}
                >
                  {s.word}
                </h3>
                <p
                  data-rise
                  className="mt-3 max-w-xs text-sm sm:text-base"
                  style={{ "--rise-i": 3 } as CSSProperties}
                >
                  {s.line}
                </p>
                {i === SECTIONS.length - 1 && (
                  <button
                    type="button"
                    data-rise
                    className="mt-5 inline-block rounded-full bg-[#2b2620] px-4 py-2 text-sm text-[#ece4d2]"
                    style={{ "--rise-i": 4 } as CSSProperties}
                  >
                    See the spring batch
                  </button>
                )}
              </div>
            </div>
          ),
        }))}
      />
    </div>
  );
}

/* ───────────────────────── Before / after ───────────────────────── */

export function BeforeAfterDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className={`${card} max-w-3xl gap-3 p-4 sm:p-5`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">IMG_2041.raw</p>
          <p className="text-xs text-muted-foreground">Preset: Warm evening · +0.4 EV</p>
        </div>
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" /> Replay
        </button>
      </div>
      <CompareSlider
        key={run}
        label="Compare the raw and graded photo"
        beforeLabel="Raw"
        afterLabel="Graded"
        className="aspect-[4/3] overflow-hidden rounded-xl sm:aspect-[16/9]"
        before={
          <Scene
            kind="harbour"
            className="[filter:grayscale(0.8)_contrast(0.8)_brightness(1.08)]"
          />
        }
        after={<Scene kind="harbour" />}
      />
    </div>
  );
}

/* ───────────────────────── Filmstrip ───────────────────────── */

export function FilmstripDemo() {
  const [i, setI] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<{ x: number; w: number } | null>(null);

  useEffect(() => {
    const el = strip.current;
    const b = el?.querySelectorAll<HTMLElement>("[data-thumb]")[i];
    if (!el || !b) return;
    const place = () => setMark({ x: b.offsetLeft, w: b.offsetWidth });
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    // Keep the active thumbnail in view without scrolling the page.
    const left = b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2;
    el.scrollTo({
      left,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    return () => ro.disconnect();
  }, [i]);

  const all = [
    ...SCENES,
    { kind: "harbour" as const, place: "Calder Bay, from the pier" },
    { kind: "ridge" as const, place: "Ostra Ridge, south face" },
    { kind: "dunes" as const, place: "Saltmark, the road's end" },
  ];
  return (
    <div
      className={`${shell} max-w-3xl gap-3 border-neutral-800 bg-neutral-900 p-3 text-neutral-100 sm:p-4`}
    >
      <Slideshow
        label="Photo library"
        transition="scale"
        index={i}
        onIndexChange={setI}
        dots={false}
        className="aspect-[4/3] overflow-hidden rounded-lg sm:aspect-[16/9]"
        slides={all.map((s, k) => ({
          id: s.place,
          label: s.place,
          content: (
            <div className={k >= SCENES.length ? "[&_svg]:[transform:scaleX(-1)]" : ""}>
              <Scene kind={s.kind} />
            </div>
          ),
        }))}
      />
      <div className="flex items-center justify-between px-1 text-xs text-neutral-400">
        <span>{all[i].place}</span>
        <span className="tabular-nums">
          {i + 1} / {all.length}
        </span>
      </div>
      <div ref={strip} className="relative overflow-x-auto pb-1 [scrollbar-width:none]">
        <div className="relative flex w-max gap-2 p-1">
          {all.map((s, k) => (
            <button
              key={s.place}
              type="button"
              data-thumb
              aria-label={`Show ${s.place}`}
              aria-current={k === i}
              onClick={() => setI(k)}
              className={`h-12 w-16 shrink-0 overflow-hidden rounded-md transition-[opacity,transform] duration-200 sm:h-14 sm:w-20 ${k === i ? "opacity-100" : "opacity-50 hover:opacity-80"} ${k >= SCENES.length ? "[&_svg]:[transform:scaleX(-1)]" : ""}`}
            >
              <Scene kind={s.kind} />
            </button>
          ))}
          {mark && (
            <span
              aria-hidden
              className="pointer-events-none absolute top-1 left-0 h-12 rounded-md ring-2 ring-white transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:h-14"
              style={{ transform: `translateX(${mark.x}px)`, width: mark.w }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Infinite drag carousel ───────────────────────── */

const STAYS = [
  { kind: "tarn", name: "Boathouse at Greyhowe", where: "Lakes", price: 142, rating: 4.92 },
  { kind: "harbour", name: "Net loft, Calder Bay", where: "Coast", price: 118, rating: 4.81 },
  { kind: "ridge", name: "Shepherd's bothy", where: "Uplands", price: 64, rating: 4.95 },
  { kind: "city", name: "Flat above the bindery", where: "Merrow", price: 96, rating: 4.7 },
  { kind: "meadow", name: "Hollin orchard cabin", where: "Valley", price: 88, rating: 4.88 },
  { kind: "dunes", name: "Saltmark beach hut", where: "Coast", price: 72, rating: 4.66 },
  { kind: "tarn", name: "Old ferry house", where: "Lakes", price: 165, rating: 4.9 },
] as const;

export function DragCarouselDemo() {
  return (
    <div className={`${card} max-w-4xl gap-3 overflow-hidden py-5`}>
      <div className="px-5">
        <p className="text-sm font-medium">Stays for the long weekend</p>
        <p className="text-xs text-muted-foreground">
          Drag or flick either way; it never runs out.
        </p>
      </div>
      <DragCarousel
        label="Stays"
        items={STAYS.map((s, k) => ({
          id: `${s.name}`,
          label: s.name,
          content: (
            <article className="overflow-hidden rounded-xl border bg-background shadow-sm">
              <div className={`aspect-[4/3] ${k === 6 ? "[&_svg]:[transform:scaleX(-1)]" : ""}`}>
                <Scene kind={s.kind} />
              </div>
              <div className="grid gap-0.5 p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-medium">{s.name}</p>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs">
                    <Star className="size-3 fill-current" aria-hidden />
                    {s.rating.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{s.where}</p>
                <p className="mt-1">
                  <span className="font-semibold">€{s.price}</span>
                  <span className="text-muted-foreground"> / night</span>
                </p>
              </div>
            </article>
          ),
        }))}
      />
    </div>
  );
}

/* ───────────────────────── Ruler scrubber ───────────────────────── */

const CHAPTERS = [
  { at: 0, title: "Cold open" },
  { at: 312, title: "The first survey" },
  { at: 905, title: "Why the bridge moved" },
  { at: 1540, title: "Twelve metres in a night" },
  { at: 2110, title: "What the engineers kept" },
  { at: 2560, title: "Listener letters" },
];
const LENGTH = 2772;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const chapterAt = (s: number) => [...CHAPTERS].reverse().find((c) => c.at <= s) ?? CHAPTERS[0];

export function RulerDemo() {
  const [t, setT] = useState(1100);
  const ch = chapterAt(t);
  return (
    <div className={`${card} max-w-2xl gap-5 p-5 sm:p-6`}>
      <div className="flex items-center gap-3">
        <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-[#1f3b4d] font-heading text-lg font-bold text-[#f2d49b]">
          48
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">The bridge that moved</p>
          <p className="truncate text-xs text-muted-foreground">Slow Structures · Episode 48</p>
        </div>
      </div>
      <RulerSlider
        label="Playback position"
        min={0}
        max={LENGTH}
        step={1}
        ticks={64}
        value={t}
        onChange={setT}
        marks={CHAPTERS.slice(1).map((c) => c.at)}
        valueText={(v) => `${clock(v)} of ${clock(LENGTH)}, ${chapterAt(v).title}`}
        bubble={(v) => (
          <span className="tabular-nums">
            <span className="font-semibold">{clock(v)}</span>
            <span className="text-muted-foreground"> · {chapterAt(v).title}</span>
          </span>
        )}
        style={{ "--ruler-accent": "oklch(0.72 0.16 60)" } as CSSProperties}
      />
      <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>{clock(t)}</span>
        <span>Chapter {CHAPTERS.indexOf(ch) + 1} of 6</span>
        <span>-{clock(LENGTH - t)}</span>
      </div>
    </div>
  );
}

/* ───────────────────────── Arc dial ───────────────────────── */

export function DialDemo() {
  const [deg, setDeg] = useState(234);
  return (
    <div
      className={`${shell} max-w-2xl gap-2 overflow-hidden border-neutral-800 bg-neutral-950 px-4 pt-6 pb-2 text-neutral-100 sm:px-8`}
    >
      <ArcDial
        label="Heading"
        defaultValue={234}
        onChange={setDeg}
        className="[--dial-accent:#f5c542]"
        readout={(v) => (
          <div className="text-center">
            <p className="font-heading text-5xl font-light tabular-nums sm:text-6xl">{v}°</p>
            <p className="mt-1 text-xs tracking-[0.3em] text-neutral-400 uppercase">
              {compassPoint(v)} · heading
            </p>
          </div>
        )}
      />
      <p className="pb-3 text-center text-xs text-neutral-500">
        Bearing to Calder Light: {Math.abs(((deg - 212 + 540) % 360) - 180)}° off
      </p>
    </div>
  );
}

/* ───────────────────────── Price range with histogram ───────────────────────── */

const BUCKETS = Array.from({ length: 32 }, (_, i) =>
  Math.round(
    80 * Math.exp(-((i - 8) ** 2) / 36) + 34 * Math.exp(-((i - 19) ** 2) / 14) + 4 + ((i * 7) % 5),
  ),
);
const PMIN = 40;
const PMAX = 600;

export function PriceRangeDemo() {
  const [v, setV] = useState<[number, number]>([110, 340]);
  const width = (PMAX - PMIN) / BUCKETS.length;
  const count = BUCKETS.reduce((sum, c, i) => {
    const mid = PMIN + (i + 0.5) * width;
    return mid >= v[0] && mid <= v[1] ? sum + c : sum;
  }, 0);
  return (
    <div className={`${card} max-w-xl gap-5 p-5 sm:p-6`}>
      <div>
        <p className="text-sm font-medium">Price per night</p>
        <p className="text-xs text-muted-foreground">Before fees and taxes</p>
      </div>
      <RangeHistogram
        data={BUCKETS}
        min={PMIN}
        max={PMAX}
        step={5}
        minGap={20}
        value={v}
        onChange={setV}
        labels={["Minimum price", "Maximum price"]}
        valueText={(p) => `€${p}`}
        className="text-foreground"
      />
      <div className="grid grid-cols-2 gap-3">
        {(["Minimum", "Maximum"] as const).map((l, k) => (
          <div key={l} className="rounded-lg border px-3 py-2">
            <p className="text-xs text-muted-foreground">{l}</p>
            <p className="font-medium tabular-nums">
              €{v[k]}
              {k === 1 && v[1] === PMAX ? "+" : ""}
            </p>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-transform active:scale-[0.98]"
      >
        Show <span className="tabular-nums">{count}</span> stays
      </button>
    </div>
  );
}

/* ───────────────────────── Stepped slider ───────────────────────── */

const KEEP = [
  { label: "1 day", gb: 2.6 },
  { label: "3 days", gb: 6.1 },
  { label: "1 week", gb: 12.8 },
  { label: "2 weeks", gb: 21.5 },
  { label: "1 month", gb: 38.9 },
];

export function SteppedDemo() {
  const [i, setI] = useState(2);
  return (
    <div className={`${card} max-w-lg gap-5 p-5 sm:p-6`}>
      <div>
        <p className="text-sm font-medium">Keep snapshots for</p>
        <p className="text-xs text-muted-foreground">Project “harbour-api” · production database</p>
      </div>
      <StepSlider label="Keep snapshots for" stops={KEEP} index={i} onChange={setI} />
      <div className="flex items-baseline justify-between gap-3 rounded-lg bg-muted px-3 py-2.5 text-sm">
        <span className="text-muted-foreground">Older snapshots are deleted</span>
        <span className="font-medium tabular-nums">≈ {KEEP[i].gb.toFixed(1)} GB</span>
      </div>
    </div>
  );
}
