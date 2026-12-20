"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type ReactNode, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { NotifyContext, type Page } from "./parts";

/*
 * Strata: the customer-stories row of an edge platform's landing page (the platform is
 * "Meridian"). Tall solid cards in a horizontal row that snaps, each with a wordmark, a big
 * initial drawn from thin vertical lines, and one sentence about what the customer built.
 */

const STORIES: Array<{
  name: string;
  letter: string;
  bg: string;
  story: string;
  glyph: ReactNode;
}> = [
  {
    name: "Pagoda",
    letter: "P",
    bg: "linear-gradient(180deg,#2B27A3 0%,#4B4FE0 100%)",
    story: "Pagoda keeps 40 million group chats in sync across six continents with Meridian.",
    glyph: <path d="M8 1 15 6H1Zm0 5 7 5H1Zm-1 5h2v4H7Z" />,
  },
  {
    name: "Halvard",
    letter: "H",
    bg: "#151515",
    story: "Halvard runs live multiplayer canvases for 2,000 design teams on Meridian.",
    glyph: <path d="M1 2h4v12H1Zm10 0h4v12h-4ZM5 7h6v2H5Z" />,
  },
  {
    name: "Tessel",
    letter: "T",
    bg: "#0E4B48",
    story: "Tessel cut checkout latency from 480 ms to 90 ms by moving pricing to Meridian.",
    glyph: <path d="m8 0 4 4-4 4-4-4Zm0 8 4 4-4 4-4-4ZM4 4l4 4-4 4-4-4Zm8 0 4 4-4 4-4-4Z" />,
  },
  {
    name: "Ockham",
    letter: "O",
    bg: "#A3401D",
    story: "Ockham serves 9 billion map tiles a month from Meridian's edge cache.",
    glyph: (
      <path d="M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm4.5-3.5 1.4 1.4-12 12-1.4-1.4Z" />
    ),
  },
  {
    name: "Vireo",
    letter: "V",
    bg: "#4A2150",
    story: "Vireo ships firmware to 1.2 million thermostats without taking a region offline.",
    glyph: <path d="M0 2h4l4 8 4-8h4L9 15H7Z" />,
  },
  {
    name: "Nimbalo",
    letter: "N",
    bg: "#1E3858",
    story:
      "Nimbalo moved 300 TB of school records off ageing servers in one weekend with Meridian.",
    glyph: (
      <path d="M3 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm10 0a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM8 1a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
    ),
  },
];

const W = 240;
const H = 260;
const STEP = 6;
const DASHES = ["10 6 4 0", "14 6", "6 4 3 7", "28 12", "3 2 9 6", "18 2"];

/** A deterministic 0..1 value per line, so server and client agree. */
const rand = (i: number, k: number) => ((i * 37 + k * 11) % 19) / 18;

function LineLetter({ letter, k }: { letter: string; k: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const mask = `strata-m-${uid}`;
  const fade = `strata-f-${uid}`;
  const count = Math.floor(W / STEP);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      <defs>
        <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={H}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <text
            x={W / 2}
            y={H - 18}
            textAnchor="middle"
            fontSize="280"
            fontWeight="800"
            fill="#fff"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {letter}
          </text>
        </mask>
      </defs>
      <g opacity="0.12">
        {Array.from({ length: count }, (_, i) => (
          <line
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed lines
            key={i}
            x1={i * STEP + 3}
            x2={i * STEP + 3}
            y1={H}
            y2={0}
            stroke="#fff"
            strokeWidth="1"
            strokeDasharray={DASHES[(i + k) % DASHES.length]}
            className="strata-line"
            style={{ animationDuration: `${(2.2 + rand(i, k) * 2).toFixed(2)}s` }}
          />
        ))}
      </g>
      <g mask={`url(#${mask})`}>
        {Array.from({ length: count }, (_, i) => (
          <line
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed lines
            key={i}
            x1={i * STEP + 3}
            x2={i * STEP + 3}
            y1={H}
            y2={0}
            stroke={`url(#${fade})`}
            strokeWidth="1.6"
            strokeDasharray={DASHES[(i * 3 + k) % DASHES.length]}
            opacity={(0.45 + rand(i, k + 3) * 0.5).toFixed(2)}
            className="strata-line"
            style={{
              animationDuration: `${(1.4 + rand(i, k + 1) * 1.6).toFixed(2)}s`,
              animationDelay: `${(-rand(i, k + 2) * 2).toFixed(2)}s`,
            }}
          />
        ))}
      </g>
    </svg>
  );
}

const CSS = `
@keyframes strata-in { from { opacity: 0; transform: translateX(48px); } }
@keyframes strata-rise { to { stroke-dashoffset: -40; } }
@keyframes strata-flicker { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
.strata-card { animation: strata-in 720ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
.strata-line { animation: strata-rise 3s linear infinite paused; }
.strata-card:hover .strata-line, .strata-card:focus-within .strata-line { animation-play-state: running; }
.strata-card:hover .strata-art { animation: strata-flicker 1.6s ease-in-out infinite; }
.strata-art { transition: transform 600ms cubic-bezier(0.2, 0.7, 0.2, 1); }
.strata-card:hover .strata-art { transform: translateY(-6px); }
.strata-arrow { transition: transform 220ms ease-out; }
.strata-card:hover .strata-arrow { transform: translateX(4px); }
.strata-row { scrollbar-width: none; }
.strata-row::-webkit-scrollbar { display: none; }
.strata-row[data-drag="true"] { scroll-snap-type: none; cursor: grabbing; }
@media (prefers-reduced-motion: reduce) {
  .strata-card, .strata-line, .strata-card:hover .strata-art { animation: none; }
  .strata-art, .strata-arrow { transition: none; }
}
`;

export function StrataShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const row = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: false, index: 0 });

  const step = useCallback(() => {
    const el = row.current;
    const card = el?.querySelector<HTMLElement>("[data-card]");
    if (!el || !card) return 0;
    return card.offsetWidth + Number.parseFloat(getComputedStyle(el).columnGap || "0");
  }, []);

  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const s = step() || 1;
    setEdge({
      start: el.scrollLeft < 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
      index: Math.round(el.scrollLeft / s),
    });
  }, [step]);

  useEffect(() => {
    measure();
    const el = row.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const go = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * step(), behavior: "smooth" });

  const endDrag = () => {
    const el = row.current;
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!el || !d?.moved) return;
    dragged.current = true;
    setTimeout(() => {
      dragged.current = false;
    }, 0);
    const s = step() || 1;
    el.scrollTo({ left: Math.round(el.scrollLeft / s) * s, behavior: "smooth" });
  };

  return (
    <div className="relative flex h-[38rem] flex-col overflow-hidden bg-background font-sans text-foreground">
      <style href="strata-css" precedence="medium">
        {CSS}
      </style>

      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pt-7 @xl:px-10 @xl:pt-10">
        <div className="min-w-0">
          <p className="font-mono text-[12px] text-muted-foreground">
            Customer stories · {String(edge.index + 1).padStart(2, "0")} /{" "}
            {String(STORIES.length).padStart(2, "0")}
          </p>
          <h2 className="mt-2 font-heading text-[26px] leading-[1.05] font-semibold tracking-[-0.03em] @xl:text-[34px]">
            Built on Meridian, at every scale
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous story"
            disabled={edge.start}
            onClick={() => go(-1)}
            className="grid size-10 place-items-center rounded-full border bg-background transition-colors hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-35"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next story"
            disabled={edge.end}
            onClick={() => go(1)}
            className="grid size-10 place-items-center rounded-full border bg-background transition-colors hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-35"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="relative mt-6 min-h-0 flex-1 pb-7 @xl:pb-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 bottom-7 bg-[repeating-linear-gradient(180deg,transparent_0,transparent_63px,var(--border)_63px,var(--border)_64px)] @xl:bottom-10"
        />
        <div
          ref={row}
          data-drag={dragging}
          onScroll={measure}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse" || !row.current) return;
            drag.current = { x: e.clientX, left: row.current.scrollLeft, moved: false };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            const el = row.current;
            if (!d || !el) return;
            const dx = e.clientX - d.x;
            if (!d.moved && Math.abs(dx) > 4) {
              d.moved = true;
              setDragging(true);
              el.setPointerCapture(e.pointerId);
            }
            if (d.moved) el.scrollLeft = d.left - dx;
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(e) => {
            if (dragged.current) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          className="strata-row relative flex h-full snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 @xl:gap-6 @xl:scroll-px-10 @xl:px-10"
        >
          {STORIES.map((s, i) => (
            <article
              key={s.name}
              data-card
              className="strata-card relative flex h-full w-[82%] shrink-0 snap-start flex-col overflow-hidden p-6 text-white ring-1 ring-white/10 select-none @xl:w-[46%] @3xl:w-[30%]"
              style={{ background: s.bg, animationDelay: `${i * 90}ms` }}
            >
              <div className="flex items-center gap-2 font-heading text-[17px] font-semibold tracking-tight">
                <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
                  {s.glyph}
                </svg>
                {s.name}
              </div>
              <div className="strata-art -mx-2 min-h-0 flex-1 py-3">
                <LineLetter letter={s.letter} k={i} />
              </div>
              <p className="max-w-[28ch] text-[16px] leading-snug font-medium tracking-[-0.01em] @xl:text-[17px]">
                {s.story}
              </p>
              <button
                type="button"
                onClick={() => notify(`Opening ${s.name}'s story`)}
                className="mt-4 inline-flex w-fit items-center gap-2 text-[13px] font-medium text-white/85 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Read {s.name}'s story
                <ArrowRight className="strata-arrow size-3.5" />
              </button>
            </article>
          ))}
          <span aria-hidden className="w-px shrink-0" />
        </div>
      </div>
    </div>
  );
}
