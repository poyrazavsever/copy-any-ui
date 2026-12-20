"use client";

import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Folio: the new-releases shelf of a small book publisher, Longleaf Press. A slow marquee of
 * titles in a condensed italic serif, and below it a painted valley with one hardcover turning
 * in front of it. Pick a title to swap the book and move the valley to another hour of the day.
 */

const CSS = `
.folio-track { display: flex; width: max-content; animation: folio-marquee 56s linear infinite; }
.folio-marquee:hover .folio-track, .folio-marquee:focus-within .folio-track { animation-play-state: paused; }
@keyframes folio-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }

.folio-stage { perspective: 1500px; }
.folio-turn, .folio-float { transform-style: preserve-3d; }
.folio-turn { animation: folio-turn 1000ms cubic-bezier(0.2, 0.7, 0.2, 1); }
@keyframes folio-turn {
  from { transform: rotateY(-200deg) translateY(14px); opacity: 0; }
  35% { opacity: 1; }
}
.folio-float { animation: folio-float 8s ease-in-out infinite; }
@keyframes folio-float {
  0%, 100% { transform: translateY(0) rotateY(0deg); }
  50% { transform: translateY(-10px) rotateY(9deg); }
}
.folio-shadow { animation: folio-shadow 8s ease-in-out infinite; }
@keyframes folio-shadow { 50% { transform: scaleX(0.86); opacity: 0.55; } }

.folio-book {
  position: relative; width: var(--w); height: var(--h); transform-style: preserve-3d;
  transform: rotateY(-28deg) rotateX(7deg);
  transition: transform 1100ms cubic-bezier(0.3, 0.7, 0.2, 1);
}
.folio-book[data-open="true"] { transform: translateX(calc(var(--w) * 0.5)) rotateY(-8deg) rotateX(4deg); }
.folio-book > * { position: absolute; }
.folio-back { inset: 0; transform: rotateY(180deg) translateZ(calc(var(--d) / 2)); border-radius: 2px 4px 4px 2px; }
.folio-spine {
  top: 0; height: var(--h); width: var(--d); left: calc(var(--w) / 2 - var(--d) / 2);
  transform: rotateY(-90deg) translateZ(calc(var(--w) / 2));
}
.folio-edge-r {
  top: 3px; height: calc(var(--h) - 6px); width: calc(var(--d) - 4px);
  left: calc(var(--w) / 2 - (var(--d) - 4px) / 2);
  transform: rotateY(90deg) translateZ(calc(var(--w) / 2 - 3px));
  background: repeating-linear-gradient(90deg, #F4F0E5 0 1px, #D9D1BE 1px 2px);
}
.folio-edge-t, .folio-edge-b {
  left: 0; width: calc(var(--w) - 3px); height: calc(var(--d) - 4px);
  top: calc(var(--h) / 2 - (var(--d) - 4px) / 2);
  background: repeating-linear-gradient(0deg, #F4F0E5 0 1px, #D9D1BE 1px 2px);
}
.folio-edge-t { transform: rotateX(90deg) translateZ(calc(var(--h) / 2 - 3px)); }
.folio-edge-b { transform: rotateX(-90deg) translateZ(calc(var(--h) / 2 - 3px)); }
.folio-page { inset: 3px 3px 3px 0; transform: translateZ(calc(var(--d) / 2 - 1px)); }
.folio-cover {
  inset: 0; transform-origin: left center; transform-style: preserve-3d;
  transform: translateZ(calc(var(--d) / 2));
  transition: transform 1200ms cubic-bezier(0.3, 0.7, 0.2, 1);
}
.folio-book[data-open="true"] .folio-cover { transform: translateZ(calc(var(--d) / 2)) rotateY(-158deg); }
.folio-cover > * { position: absolute; inset: 0; backface-visibility: hidden; border-radius: 2px 4px 4px 2px; }
.folio-cover-in { transform: rotateY(180deg); }

.folio-sky { transition: opacity 1600ms ease; }
.folio-layer { transition: fill 1600ms ease, opacity 1600ms ease; }
.folio-sun { transition: cx 1600ms ease, cy 1600ms ease, fill 1600ms ease, opacity 1600ms ease; }
.folio-mist { animation: folio-mist 26s ease-in-out infinite alternate; }
@keyframes folio-mist { from { transform: translateX(-40px); } to { transform: translateX(40px); } }
.folio-cloud { animation: folio-cloud 70s linear infinite; }
@keyframes folio-cloud { from { transform: translateX(-160px); } to { transform: translateX(160px); } }
.folio-details { animation: folio-details 420ms cubic-bezier(0.2, 0.7, 0.2, 1); }
@keyframes folio-details { from { opacity: 0; transform: translateY(10px); } }
.folio-plus { display: inline-block; transition: transform 300ms ease; }
[aria-expanded="true"] > .folio-plus { transform: rotate(45deg); }

@media (prefers-reduced-motion: reduce) {
  .folio-track, .folio-turn, .folio-float, .folio-shadow, .folio-mist, .folio-cloud, .folio-details { animation: none; }
  .folio-book, .folio-cover { transition: none; }
}
`;

type Motif = "ridge" | "rings" | "rain" | "wheel" | "beam";

type Hour = {
  name: string;
  sky: string;
  sun: { x: number; y: number; fill: string; o: number };
  far: string;
  mid: string;
  near: string;
  pine: string;
  meadow: string;
};

const HOURS: Hour[] = [
  {
    name: "early morning",
    sky: "linear-gradient(180deg, #BFCBD0 0%, #DCDDD3 55%, #EBE2CF 100%)",
    sun: { x: 760, y: 150, fill: "#F6E9C9", o: 0.9 },
    far: "#A5B0B2",
    mid: "#7C8B80",
    near: "#4D5F4C",
    pine: "#2F3F31",
    meadow: "#7E8758",
  },
  {
    name: "midday",
    sky: "linear-gradient(180deg, #A9BCC8 0%, #CBD6D8 60%, #E2E4DA 100%)",
    sun: { x: 520, y: 60, fill: "#FBF5E4", o: 0.85 },
    far: "#9EAEB6",
    mid: "#728673",
    near: "#455C42",
    pine: "#2B3B2C",
    meadow: "#8C975C",
  },
  {
    name: "late afternoon",
    sky: "linear-gradient(180deg, #C9C2AE 0%, #E3D3B2 60%, #EFDDB8 100%)",
    sun: { x: 250, y: 120, fill: "#F6D9A0", o: 0.9 },
    far: "#AFA394",
    mid: "#837C64",
    near: "#525038",
    pine: "#353425",
    meadow: "#A08D55",
  },
  {
    name: "dusk",
    sky: "linear-gradient(180deg, #8D8EA3 0%, #B9A6A4 55%, #DDB79B 100%)",
    sun: { x: 150, y: 196, fill: "#F2B98C", o: 0.8 },
    far: "#8A8496",
    mid: "#63626A",
    near: "#3B3F3E",
    pine: "#262A29",
    meadow: "#62614A",
  },
  {
    name: "overcast",
    sky: "linear-gradient(180deg, #BCC1BF 0%, #D3D5CF 60%, #DEDDD4 100%)",
    sun: { x: 620, y: 90, fill: "#EEEDE6", o: 0.35 },
    far: "#9CA4A2",
    mid: "#738078",
    near: "#46554A",
    pine: "#2E3A31",
    meadow: "#78825E",
  },
];

const BOOKS: Array<{
  title: string;
  author: string;
  tag: string;
  cover: string;
  print: string;
  motif: Motif;
  pages: number;
  price: string;
  blurb: string;
}> = [
  {
    title: "The Quiet Ridge",
    author: "Ines Marlowe",
    tag: "Featured",
    cover: "#2E4530",
    print: "#C9CF8F",
    motif: "ridge",
    pages: 264,
    price: "$28",
    blurb: "A year walking one mountain range, written a page a day.",
  },
  {
    title: "Field Notes on Patience",
    author: "Tomas Reyes-Hale",
    tag: "New",
    cover: "#E3D7BD",
    print: "#2A2A26",
    motif: "rings",
    pages: 192,
    price: "$24",
    blurb: "Short essays on gardens, repairs and other slow work.",
  },
  {
    title: "Slow Engines",
    author: "Hana Okafor",
    tag: "Reissue",
    cover: "#8E3B26",
    print: "#F0DDBF",
    motif: "wheel",
    pages: 312,
    price: "$32",
    blurb: "How small workshops built the machines that built the cities.",
  },
  {
    title: "The Lighthouse Ledger",
    author: "Mara Duval",
    tag: "Fiction",
    cover: "#22324A",
    print: "#E9D9A6",
    motif: "beam",
    pages: 228,
    price: "$26",
    blurb: "Forty winters of a keeper's logbook, and one entry nobody wrote.",
  },
  {
    title: "A Small Map of Weather",
    author: "Peter Lindqvist",
    tag: "Essays",
    cover: "#B9C2C0",
    print: "#26343A",
    motif: "rain",
    pages: 176,
    price: "$22",
    blurb: "Rain, fog and wind, as recorded by one village for a century.",
  },
];

const r2 = (v: number) => Math.round(v * 100) / 100;

/* ---------------------------------------------------------- landscape */

function pine(x: number, y: number, s: number) {
  const tiers = [0, 1, 2, 3];
  const w = 9 * s;
  const step = 11 * s;
  let d = `M${r2(x - 1.2 * s)} ${y}h${r2(2.4 * s)}v${r2(-6 * s)}h${r2(-2.4 * s)}Z`;
  for (const t of tiers) {
    const base = y - 5 * s - t * step;
    const half = w - t * 1.8 * s;
    d += `M${r2(x)} ${r2(base - 17 * s)}L${r2(x + half)} ${r2(base)}L${r2(x - half)} ${r2(base)}Z`;
  }
  return d;
}

const PINES_NEAR: Array<[number, number, number]> = [
  [36, 334, 1.5],
  [70, 340, 1.05],
  [112, 330, 1.85],
  [150, 338, 0.9],
  [262, 330, 0.75],
  [705, 328, 0.8],
  [842, 322, 1.4],
  [884, 330, 1.0],
  [930, 318, 1.95],
  [972, 326, 1.2],
];
const PINES_MID: Array<[number, number, number]> = [
  [200, 268, 0.5],
  [222, 272, 0.42],
  [380, 262, 0.45],
  [610, 252, 0.5],
  [632, 258, 0.4],
  [760, 262, 0.48],
];

function Landscape({ hour }: { hour: number }) {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const mist = `folio-mist-${raw}`;
  const h = HOURS[hour];
  const nearPath = PINES_NEAR.map(([x, y, s]) => pine(x, y, s)).join("");
  const midPath = PINES_MID.map(([x, y, s]) => pine(x, y, s)).join("");

  return (
    <div className="absolute inset-0 dark:brightness-[0.88]">
      {HOURS.map((t, i) => (
        <div
          key={t.name}
          className="folio-sky absolute inset-0"
          style={{ background: t.sky, opacity: i === hour ? 1 : 0 }}
        />
      ))}
      <svg
        viewBox="0 0 1000 400"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 size-full"
        aria-hidden
      >
        <defs>
          <linearGradient id={mist} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#F4F1E8" stopOpacity="0" />
            <stop offset="0.5" stopColor="#F4F1E8" stopOpacity="0.55" />
            <stop offset="1" stopColor="#F4F1E8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle
          className="folio-sun"
          cx={h.sun.x}
          cy={h.sun.y}
          r={26}
          style={{ fill: h.sun.fill, opacity: h.sun.o }}
        />
        <g className="folio-cloud" opacity={0.6}>
          <path
            d="M120 92h180M160 100h210M560 70h150M600 78h190"
            stroke="#F7F4EC"
            strokeWidth={5}
            strokeLinecap="round"
          />
        </g>
        <path
          className="folio-layer"
          style={{ fill: h.far }}
          d="M0 232L60 186L104 204L178 132L236 170L292 150L352 196L430 160L520 104L580 150L640 128L712 182L790 140L862 112L930 168L1000 146V400H0Z"
        />
        <path
          d="M178 132L196 150L184 148L170 160M520 104L540 128L526 124L512 138M862 112L878 130L866 128L852 140"
          fill="none"
          stroke="#F4F1E8"
          strokeOpacity={0.55}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path
          className="folio-layer"
          style={{ fill: h.mid }}
          d="M0 272L80 228L150 252L236 212L320 262L410 236L500 276L590 222L676 258L770 232L860 266L1000 236V400H0Z"
        />
        <path className="folio-layer" style={{ fill: h.pine }} opacity={0.75} d={midPath} />
        <rect
          className="folio-mist"
          x={-60}
          y={236}
          width={1120}
          height={70}
          fill={`url(#${mist})`}
        />
        <path
          className="folio-layer"
          style={{ fill: h.near }}
          d="M0 322Q140 288 300 310T620 306T1000 296V400H0Z"
        />
        <path className="folio-layer" style={{ fill: h.pine }} d={nearPath} />
        <path
          className="folio-layer"
          style={{ fill: h.meadow }}
          d="M0 368Q250 340 520 356T1000 346V400H0Z"
        />
        <path
          d="M0 384Q260 362 520 374T1000 366"
          fill="none"
          stroke="#F4F1E8"
          strokeOpacity={0.25}
          strokeWidth={1.5}
        />
      </svg>
    </div>
  );
}

/* --------------------------------------------------------------- book */

function CoverPrint({ motif, color }: { motif: Motif; color: string }) {
  const common = { fill: "none", stroke: color, strokeWidth: 1.4 };
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
      {motif === "ridge" ? (
        <>
          <path d="M0 100V72L18 50L30 60L50 22L66 48L78 38L100 66V100Z" fill={color} />
          <path
            d="M50 22L46 40L52 52L44 70M66 48L62 62L70 78M30 60L34 74M18 50L22 66"
            {...common}
            stroke="#1E2E20"
            strokeWidth={1.1}
          />
        </>
      ) : null}
      {motif === "rings" ? (
        <g {...common}>
          {[8, 16, 24, 32, 40].map((r) => (
            <circle key={r} cx={50} cy={56} r={r} />
          ))}
          <circle cx={50} cy={56} r={3} fill={color} />
        </g>
      ) : null}
      {motif === "wheel" ? (
        <g {...common} strokeWidth={2}>
          <circle cx={50} cy={58} r={32} />
          <circle cx={50} cy={58} r={8} fill={color} />
          <path d="M50 26V90M18 58H82M27 35L73 81M27 81L73 35" strokeWidth={1.2} />
          <path d="M0 94H100" strokeWidth={3} />
        </g>
      ) : null}
      {motif === "beam" ? (
        <g>
          <path d="M46 40L100 22V58Z" fill={color} opacity={0.35} />
          <path d="M42 40H50L54 92H38Z" fill={color} />
          <path d="M40 36H52L46 28Z" fill={color} />
          <path d="M0 92H100M8 97H92" {...common} />
        </g>
      ) : null}
      {motif === "rain" ? (
        <g {...common}>
          <path d="M22 40A14 14 0 0 1 50 34A12 12 0 0 1 76 40Z" fill={color} />
          {[26, 36, 46, 56, 66, 76].map((x, i) => (
            <path key={x} d={`M${x} ${48 + (i % 2) * 6}v34`} strokeDasharray="5 4" />
          ))}
        </g>
      ) : null}
    </svg>
  );
}

function Book({ book, open }: { book: (typeof BOOKS)[number]; open: boolean }) {
  const spineShade = `color-mix(in oklab, ${book.cover} 82%, black)`;
  return (
    <div className="folio-book" data-open={open}>
      <div className="folio-back" style={{ background: spineShade }} />
      <div className="folio-edge-r" />
      <div className="folio-edge-t" />
      <div className="folio-edge-b" />
      <div
        className="folio-spine flex items-center justify-center"
        style={{ background: spineShade, color: book.print }}
      >
        <span
          className="font-heading text-[length:calc(var(--w)*0.075)] whitespace-nowrap italic"
          style={{ writingMode: "vertical-rl" }}
        >
          {book.title} · {book.author}
        </span>
      </div>
      {/* first page, under the cover */}
      <div className="folio-page flex flex-col justify-between bg-[#F6F2E8] p-[calc(var(--w)*0.1)] text-[#25241F]">
        <span className="font-mono text-[length:calc(var(--w)*0.045)] tracking-[0.18em] uppercase opacity-60">
          Longleaf Press
        </span>
        <span className="font-heading text-[length:calc(var(--w)*0.13)] leading-[0.95] italic">
          {book.title}
        </span>
        <span className="text-[length:calc(var(--w)*0.05)] leading-snug opacity-75">
          {book.blurb}
        </span>
        <span className="font-mono text-[length:calc(var(--w)*0.045)] tracking-[0.18em] uppercase opacity-60">
          {book.author}
        </span>
      </div>
      <div className="folio-cover">
        <div
          className="flex flex-col overflow-hidden shadow-[inset_3px_0_0_rgba(0,0,0,0.18),inset_7px_0_0_rgba(255,255,255,0.06)]"
          style={{ background: book.cover, color: book.print }}
        >
          <div className="flex items-start justify-between p-[calc(var(--w)*0.08)] pb-0">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[length:calc(var(--w)*0.045)] tracking-[0.14em] uppercase opacity-80">
                {book.author}
              </span>
              <span className="font-heading text-[length:calc(var(--w)*0.135)] leading-[0.95] italic">
                {book.title}
              </span>
            </div>
            <span
              className="grid size-[calc(var(--w)*0.1)] shrink-0 place-items-center rounded-[2px] font-mono text-[length:calc(var(--w)*0.05)]"
              style={{ background: book.print, color: book.cover }}
            >
              L
            </span>
          </div>
          <div className="mt-auto h-[55%]">
            <CoverPrint motif={book.motif} color={book.print} />
          </div>
        </div>
        <div
          className="folio-cover-in grid place-items-center"
          style={{
            background: `repeating-linear-gradient(45deg, ${book.print} 0 2px, color-mix(in oklab, ${book.print} 80%, white) 2px 9px)`,
          }}
        >
          <span
            className="rounded-[2px] px-2 py-1 font-mono text-[length:calc(var(--w)*0.045)] tracking-[0.18em] uppercase"
            style={{ background: book.cover, color: book.print }}
          >
            Ex libris
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- shell */

const BAR = "font-mono text-[10.5px] tracking-[0.12em] uppercase @2xl:text-[11px]";

export function FolioShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [cart, setCart] = useState(0);
  const adding = useRef(false);
  const book = BOOKS[idx];

  const pick = (i: number) => {
    if (i === idx) return;
    setOpen(false);
    setIdx(i);
  };

  const addToCart = () => {
    if (adding.current) return;
    adding.current = true;
    setTimeout(() => {
      setCart((c) => c + 1);
    }, 900);
    setTimeout(() => {
      adding.current = false;
    }, 2600);
  };

  const run = (copy: number) =>
    BOOKS.map((b, i) => (
      <span key={`${copy}-${b.title}`} className="flex items-center">
        <span className={cn(BAR, "px-4 text-[9.5px] text-muted-foreground @2xl:px-6")} aria-hidden>
          {b.tag}
        </span>
        <button
          type="button"
          tabIndex={copy === 0 ? 0 : -1}
          aria-hidden={copy === 1 ? true : undefined}
          aria-pressed={i === idx}
          onClick={() => pick(i)}
          className={cn(
            "font-heading text-[38px] leading-none whitespace-nowrap italic transition-colors duration-300 @2xl:text-[50px]",
            i === idx ? "text-foreground" : "text-foreground/55 hover:text-foreground",
          )}
        >
          {b.title}
        </button>
      </span>
    ));

  return (
    <div className="relative flex h-[38rem] flex-col overflow-hidden bg-background text-foreground">
      <style href="folio-css" precedence="medium">
        {CSS}
      </style>

      <header
        className={cn(BAR, "drape-enter flex items-center justify-between px-4 pt-3 @2xl:px-6")}
        style={at(0)}
      >
        <span className="font-semibold tracking-[0.2em]">Longleaf Press</span>
        <span className="flex items-center gap-4">
          <span className="hidden text-muted-foreground @xl:inline">Catalogue · Spring 2026</span>
          <span aria-live="polite">[ Cart {cart} ]</span>
        </span>
      </header>
      <p className={cn(BAR, "drape-enter px-4 pt-3 text-muted-foreground @2xl:px-6")} style={at(1)}>
        [ New &amp; featured releases ]
      </p>

      <div
        className="folio-marquee drape-enter relative overflow-hidden py-3 [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]"
        style={at(2)}
      >
        <div className="folio-track">
          <div className="flex shrink-0 items-center">{run(0)}</div>
          <div className="flex shrink-0 items-center">{run(1)}</div>
        </div>
      </div>

      <section
        aria-label="Featured book"
        className="drape-enter flex min-h-0 flex-1 flex-col px-2 pb-2 @2xl:px-3"
        style={at(3)}
      >
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-[var(--radius-lg)]">
          <Landscape hour={idx} />

          <div className="absolute inset-0 grid place-items-center pb-4">
            <div className="folio-stage relative [--d:24px] [--h:188px] [--w:130px] @2xl:[--d:32px] @2xl:[--h:262px] @2xl:[--w:180px]">
              <div
                className="folio-shadow absolute -bottom-7 left-1/2 h-4 w-[150%] -translate-x-1/2 rounded-[50%] bg-[#1B2118]/35 blur-md"
                aria-hidden
              />
              <div key={idx} className="folio-turn">
                <div className="folio-float">
                  <Book book={book} open={open} />
                </div>
              </div>
            </div>
          </div>

          <span
            className={cn(
              BAR,
              "absolute top-3 right-3 rounded-[3px] bg-[#F4F1E8]/80 px-2 py-1 text-[9.5px] text-[#2A2C26]",
            )}
          >
            {HOURS[idx].name}
          </span>

          {details ? (
            <div
              className="folio-details absolute inset-x-3 bottom-3 flex flex-col gap-3 rounded-[var(--radius-md)] bg-background/95 p-4 text-foreground @2xl:inset-x-auto @2xl:right-4 @2xl:bottom-4 @2xl:w-72"
              role="dialog"
              aria-label={`${book.title} details`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-heading text-2xl leading-none italic">{book.title}</span>
                <span className="font-mono text-sm">{book.price}</span>
              </div>
              <p className="text-[13px] leading-snug text-muted-foreground">{book.blurb}</p>
              <dl className={cn(BAR, "grid grid-cols-2 gap-y-1 text-[10px]")}>
                <dt className="text-muted-foreground">Author</dt>
                <dd>{book.author}</dd>
                <dt className="text-muted-foreground">Format</dt>
                <dd>Hardcover, cloth</dd>
                <dt className="text-muted-foreground">Pages</dt>
                <dd>{book.pages}</dd>
                <dt className="text-muted-foreground">Ships</dt>
                <dd>In 2–3 days</dd>
              </dl>
              <span onClickCapture={addToCart} className="contents">
                <ActionButton
                  size="sm"
                  className="w-full font-mono text-[11px] tracking-[0.12em] uppercase"
                  toast={`${book.title} is in your cart.`}
                  done="In cart"
                >
                  Add to cart · {book.price}
                </ActionButton>
              </span>
            </div>
          ) : null}
        </div>

        <div className={cn(BAR, "flex items-center justify-between gap-3 px-1 pt-2")}>
          <span className="min-w-0 truncate">
            [+] {book.title}
            <span className="hidden text-muted-foreground @xl:inline"> — {book.author}</span>
          </span>
          <span className="flex shrink-0 items-center gap-4 @2xl:gap-6">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => {
                setDetails(false);
                setOpen((o) => !o);
              }}
              className="flex items-center gap-1.5 hover:underline"
            >
              {open ? "Close book" : "Open book"} <span className="folio-plus">[+]</span>
            </button>
            <button
              type="button"
              aria-expanded={details}
              onClick={() => setDetails((d) => !d)}
              className="hidden items-center gap-1.5 hover:underline @md:flex"
            >
              View details <span className="folio-plus">[+]</span>
            </button>
            <button
              type="button"
              aria-expanded={details}
              onClick={() => setDetails((d) => !d)}
              className="flex items-center gap-1.5 hover:underline @md:hidden"
            >
              Details <span className="folio-plus">[+]</span>
            </button>
          </span>
        </div>
      </section>
    </div>
  );
}
