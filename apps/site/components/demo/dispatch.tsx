"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { type CSSProperties, type ReactNode, useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Dispatch: the journal section of a small print studio's site. A white page crossed by faint
 * hairline arcs, a heavy condensed upper-case heading with a tiny count, a black button, and tall
 * image cards whose art is drawn in SVG. Cards scroll as a carousel and filter by category.
 */

type Cat = "Process" | "Type" | "Business" | "Tools";
const CATS: Array<"All" | Cat> = ["All", "Process", "Type", "Business", "Tools"];

type Post = { cat: Cat; date: string; title: string; excerpt: string; art: number };

const POSTS: Post[] = [
  {
    cat: "Business",
    date: "Feb 12, 2026",
    title: "Ink is a budget line",
    excerpt:
      "We tracked every gram of ink for a quarter. Spot colours cost us more than paper did.",
    art: 0,
  },
  {
    cat: "Type",
    date: "Jan 28, 2026",
    title: "Kerning by ear",
    excerpt:
      "Metal type taught us to space letters by rhythm. The numbers came afterwards, if at all.",
    art: 1,
  },
  {
    cat: "Process",
    date: "Jan 9, 2026",
    title: "Why our quotes take a day",
    excerpt:
      "A fast quote is a guess. Here is the checklist we run before we send a single number.",
    art: 2,
  },
  {
    cat: "Tools",
    date: "Dec 15, 2025",
    title: "The press we almost bought",
    excerpt: "A 1962 cylinder press, two weekends of inspection, and the crack we nearly missed.",
    art: 3,
  },
  {
    cat: "Process",
    date: "Nov 30, 2025",
    title: "Proofs, not promises",
    excerpt: "Clients sign a printed proof now, never a screen. Disputes dropped from nine to one.",
    art: 4,
  },
  {
    cat: "Business",
    date: "Nov 4, 2025",
    title: "Pricing a reprint",
    excerpt:
      "Plates are already made, so why charge more? Because the second run is never the same.",
    art: 5,
  },
  {
    cat: "Type",
    date: "Oct 18, 2025",
    title: "A grid for receipts",
    excerpt:
      "Forty-millimetre paper, three columns and a baseline that survives a thermal printer.",
    art: 6,
  },
  {
    cat: "Tools",
    date: "Sep 22, 2025",
    title: "Ten years of one stapler",
    excerpt:
      "It has bound eleven thousand zines. A short note on buying tools that can be repaired.",
    art: 7,
  },
];

const CSS = `
.dispatch-track { scrollbar-width: none; scroll-behavior: smooth; }
.dispatch-track::-webkit-scrollbar { display: none; }
.dispatch-arc { animation: dispatch-draw 2.4s cubic-bezier(0.6, 0, 0.2, 1) both; animation-delay: var(--dispatch-d, 0ms); }
@keyframes dispatch-draw { from { stroke-dashoffset: 1; } }
.dispatch-card { animation: dispatch-in 640ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: calc(var(--dispatch-i, 0) * 80ms + 120ms); }
@keyframes dispatch-in { from { opacity: 0; transform: translateY(22px); clip-path: inset(12% 0 0 0); } }
.dispatch-art { transition: transform 900ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.dispatch-card:hover .dispatch-art, .dispatch-card:focus-within .dispatch-art { transform: scale(1.08); }
.dispatch-link { background: linear-gradient(currentColor, currentColor) 0 100% / 100% 1px no-repeat; transition: background-size 320ms ease; }
.dispatch-card:hover .dispatch-link { background-size: 0% 1px; background-position: 100% 100%; }
.dispatch-word { display: inline-block; animation: dispatch-rise 720ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: var(--dispatch-d, 0ms); }
@keyframes dispatch-rise { from { opacity: 0; transform: translateY(0.5em); } }
.dispatch-bar { transition: transform 300ms ease-out, width 300ms ease-out; }
@media (prefers-reduced-motion: reduce) {
  .dispatch-arc, .dispatch-card, .dispatch-word { animation: none; }
  .dispatch-art, .dispatch-link, .dispatch-bar { transition: none; }
  .dispatch-track { scroll-behavior: auto; }
}
`;

const r = (v: number) => Math.round(v * 100) / 100;

/** Abstract cover art, one per post, drawn on a 300 × 460 canvas. */
function Art({ n }: { n: number }) {
  const shapes: ReactNode[] = [];
  let bg = "#151A2E";
  if (n === 0) {
    bg = "#141B33";
    for (let y = 0; y < 23; y++)
      for (let x = 0; x < 15; x++) {
        const d = Math.hypot(x * 20 - 150, y * 20 - 250);
        const rad = r(Math.max(0, 7 - d / 30));
        if (rad > 0.4)
          shapes.push(
            <circle key={`${x}-${y}`} cx={x * 20 + 10} cy={y * 20 + 10} r={rad} fill="#3B4C8C" />,
          );
      }
    shapes.push(<circle key="sun" cx={186} cy={238} r={88} fill="#E8642C" />);
    shapes.push(
      <circle key="sun2" cx={186} cy={238} r={88} fill="none" stroke="#F3B28E" strokeWidth={1} />,
    );
  } else if (n === 1) {
    bg = "#0F0F10";
    shapes.push(
      <text
        key="g"
        x={150}
        y={360}
        textAnchor="middle"
        fontSize={420}
        fontFamily="Georgia, serif"
        fill="none"
        stroke="#D8CBB0"
        strokeWidth={1.5}
      >
        &amp;
      </text>,
    );
    for (let i = 0; i < 6; i++)
      shapes.push(
        <line key={i} x1={0} x2={300} y1={130 + i * 46} y2={130 + i * 46} stroke="#3A342A" />,
      );
    shapes.push(<rect key="cursor" x={212} y={168} width={6} height={140} fill="#C9472F" />);
  } else if (n === 2) {
    bg = "#10281F";
    const tones = ["#1E4A39", "#2B6650", "#3B8469", "#C7D9B8", "#E9E0C8"];
    for (let i = 0; i < 9; i++)
      shapes.push(
        <rect
          key={i}
          x={40 + (i % 2) * 14}
          y={120 + i * 26}
          width={220 - (i % 3) * 18}
          height={18}
          rx={2}
          fill={tones[i % tones.length]}
          transform={`rotate(${(i % 2 ? 1 : -1) * (i * 0.6)} 150 ${120 + i * 26})`}
        />,
      );
  } else if (n === 3) {
    bg = "#1A1A1A";
    for (let i = 0; i < 9; i++)
      shapes.push(
        <circle
          key={i}
          cx={150}
          cy={250}
          r={24 + i * 18}
          fill="none"
          stroke={i === 4 ? "#D9A441" : "#4A4A46"}
          strokeWidth={i === 4 ? 3 : 1}
        />,
      );
    shapes.push(<rect key="bar" x={0} y={244} width={300} height={12} fill="#2C2C2A" />);
    shapes.push(<circle key="hub" cx={150} cy={250} r={14} fill="#D9A441" />);
  } else if (n === 4) {
    bg = "#2A1530";
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < 5; x++)
        shapes.push(
          <rect
            key={`${x}-${y}`}
            x={26 + x * 52}
            y={90 + y * 52}
            width={36}
            height={36}
            fill={(x + y) % 4 === 0 ? "#E46F9A" : "none"}
            stroke="#7A4A82"
            transform={`rotate(${((x * 7 + y * 11) % 5) * 9 - 18} ${44 + x * 52} ${108 + y * 52})`}
          />,
        );
  } else if (n === 5) {
    bg = "#0E2A2D";
    for (let i = 0; i < 7; i++)
      shapes.push(
        <rect
          key={i}
          x={24 + i * 38}
          y={380 - i * 34 - 40}
          width={30}
          height={i * 34 + 40}
          fill={i === 5 ? "#F2C14E" : "#1F5559"}
        />,
      );
    shapes.push(
      <polyline
        key="l"
        points="24,340 62,300 100,318 138,240 176,252 214,170 252,150 290,96"
        fill="none"
        stroke="#9ED2CF"
        strokeWidth={2}
      />,
    );
  } else if (n === 6) {
    bg = "#3A1414";
    for (let i = 0; i < 30; i++)
      shapes.push(
        <line key={i} x1={i * 10 + 5} x2={i * 10 + 5} y1={0} y2={460} stroke="#5A2622" />,
      );
    shapes.push(<circle key="c" cx={108} cy={200} r={70} fill="#E9D8C4" />);
    shapes.push(<rect key="r" x={150} y={200} width={110} height={150} fill="#B5372B" />);
  } else {
    bg = "#24190F";
    for (let i = -10; i < 30; i++)
      shapes.push(
        <line
          key={i}
          x1={i * 22}
          y1={460}
          x2={i * 22 + 300}
          y2={0}
          stroke="#3A2A1A"
          strokeWidth={8}
        />,
      );
    shapes.push(<path key="half" d="M 40 300 A 110 110 0 0 1 260 300 Z" fill="#EF8F3A" />);
    shapes.push(<rect key="base" x={40} y={300} width={220} height={6} fill="#F6D7B2" />);
  }
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 460"
      preserveAspectRatio="xMidYMid slice"
      className="dispatch-art absolute inset-0 size-full"
    >
      <rect width={300} height={460} fill={bg} />
      {shapes}
    </svg>
  );
}

function Arcs() {
  const arcs = [
    { cx: 30, cy: 110, rad: 62 },
    { cx: 64, cy: -40, rad: 90 },
    { cx: 96, cy: 120, rad: 44 },
  ];
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full text-foreground/[0.09]"
    >
      {arcs.map((a, i) => (
        <circle
          key={a.cx}
          cx={a.cx}
          cy={a.cy}
          r={a.rad}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray={1}
          className="dispatch-arc"
          style={{ "--dispatch-d": `${i * 260}ms` } as CSSProperties}
        />
      ))}
    </svg>
  );
}

export function DispatchShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [cat, setCat] = useState<"All" | Cat>("All");
  const [pos, setPos] = useState({ at: 0, max: 1, view: 1 });
  const track = useRef<HTMLDivElement>(null);
  const posts = cat === "All" ? POSTS : POSTS.filter((p) => p.cat === cat);

  const measure = () => {
    const el = track.current;
    if (!el) return;
    setPos({ at: el.scrollLeft, max: el.scrollWidth - el.clientWidth, view: el.clientWidth });
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when the filter changes
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    el.scrollLeft = 0;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cat]);

  const step = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const w = card ? card.offsetWidth + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * w });
  };

  const atStart = pos.at <= 2;
  const atEnd = pos.at >= pos.max - 2;
  const total = pos.max + pos.view;
  const count = String(posts.length).padStart(2, "0");

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="dispatch-css" precedence="medium">
        {CSS}
      </style>
      <Arcs />

      <div className="relative h-full overflow-x-hidden overflow-y-auto @3xl:overflow-hidden">
        <div className="grid gap-6 px-4 py-6 @xl:px-8 @xl:py-8 @3xl:h-full @3xl:grid-cols-[15rem_minmax(0,1fr)] @3xl:gap-10 @3xl:px-10 @3xl:py-9">
          {/* left column */}
          <div className="flex flex-col @3xl:justify-between">
            <h2 className="flex items-start gap-2 font-heading text-[44px] leading-[0.92] uppercase @xl:text-[56px] @3xl:text-[60px]">
              <span className="overflow-hidden pb-1">
                <span className="dispatch-word" style={{ "--dispatch-d": "60ms" } as CSSProperties}>
                  Latest
                </span>
                <br />
                <span
                  className="dispatch-word"
                  style={{ "--dispatch-d": "180ms" } as CSSProperties}
                >
                  Dispatch
                </span>
              </span>
              <span
                key={count}
                className="dispatch-word mt-1 font-mono text-[12px] tracking-normal normal-case"
              >
                /{count}
              </span>
            </h2>
            <div className="mt-4 @3xl:mt-0">
              <p
                className="drape-enter max-w-[22rem] text-[15px] leading-[1.55] text-muted-foreground @3xl:text-foreground"
                style={at(2)}
              >
                Notes from a four-person print studio in Porto: how we quote, what breaks, and the
                tools we keep fixing instead of replacing.
              </p>
              <button
                type="button"
                onClick={() => notify("Opening the archive: 48 articles since 2019")}
                className="drape-enter drape-press mt-5 inline-flex h-11 items-center gap-2 bg-primary px-5 text-[14px] text-primary-foreground transition-[gap] hover:gap-3"
                style={at(3)}
              >
                Browse the archive
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>

          {/* right column */}
          <div className="flex min-w-0 flex-col">
            <div className="flex items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Category"
                className="dispatch-track -mx-1 flex min-w-0 gap-1 overflow-x-auto px-1"
              >
                {CATS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={cat === c}
                    onClick={() => setCat(c)}
                    className={cn(
                      "drape-press h-8 shrink-0 border px-3 font-mono text-[12px] transition-colors",
                      cat === c
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-muted-foreground hover:border-foreground hover:text-foreground",
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="hidden shrink-0 gap-1 @xl:flex">
                <button
                  type="button"
                  aria-label="Previous articles"
                  disabled={atStart}
                  onClick={() => step(-1)}
                  className="drape-press grid size-8 place-items-center border border-foreground transition-opacity hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-30"
                >
                  <ArrowLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next articles"
                  disabled={atEnd}
                  onClick={() => step(1)}
                  className="drape-press grid size-8 place-items-center border border-foreground transition-opacity hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-30"
                >
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </div>

            <div
              ref={track}
              onScroll={measure}
              className="dispatch-track mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto"
            >
              {posts.map((p, i) => (
                <article
                  key={`${cat}-${p.title}`}
                  data-card
                  className="dispatch-card relative h-[22rem] w-[82%] shrink-0 snap-start overflow-hidden bg-[#111] text-white @xl:h-[25rem] @xl:w-[15.5rem] @3xl:h-[26.5rem] @3xl:w-[16.5rem]"
                  style={{ "--dispatch-i": i } as CSSProperties}
                >
                  <Art n={p.art} />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.62),rgba(0,0,0,0)_38%,rgba(0,0,0,0)_55%,rgba(0,0,0,0.78))]"
                  />
                  <div className="relative flex h-full flex-col justify-between p-4">
                    <div>
                      <p className="font-mono text-[11px] text-white/85">
                        {p.cat} <span className="text-white/50">|</span> {p.date}
                      </p>
                      <h3 className="mt-2 font-heading text-[26px] leading-[1] uppercase">
                        {p.title}
                      </h3>
                    </div>
                    <div>
                      <p className="line-clamp-2 text-[13px] leading-snug text-white/85">
                        {p.excerpt}
                      </p>
                      <button
                        type="button"
                        onClick={() => notify(`Opening “${p.title}”, 6 min read`)}
                        className="mt-3 inline-flex items-center gap-1 text-[13px] after:absolute after:inset-0"
                      >
                        <span className="dispatch-link pb-0.5">Read article</span>
                        <ArrowUpRight className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
              <span className="tabular-nums">
                {String(
                  Math.min(
                    posts.length,
                    Math.round((pos.at / Math.max(1, total)) * posts.length) + 1,
                  ),
                ).padStart(2, "0")}{" "}
                / {count}
              </span>
              <span className="relative h-px flex-1 bg-border">
                <span
                  className="dispatch-bar absolute inset-y-0 left-0 bg-foreground"
                  style={{
                    width: `${Math.min(100, (pos.view / Math.max(1, total)) * 100)}%`,
                    transform: `translateX(${(pos.at / Math.max(1, pos.view)) * 100}%)`,
                  }}
                />
              </span>
              <span className="@xl:hidden">Swipe</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
