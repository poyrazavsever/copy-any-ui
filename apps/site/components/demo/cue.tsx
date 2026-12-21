"use client";

import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Cue: a flashcard app inside a drawn jungle. Deep green canvas, layered leaves and vines, a teal
 * river with a canoe, a cream serif headline and one white study card that flips, swipes and quizzes.
 */

const CSS = `
.cue-sway { transform-origin: 0 0; animation: cue-sway 5.5s ease-in-out infinite alternate; animation-delay: var(--cue-d, 0s); }
@keyframes cue-sway { from { transform: rotate(calc(var(--cue-a, 3deg) * -1)); } to { transform: rotate(var(--cue-a, 3deg)); } }
.cue-ripple { stroke-dasharray: 26 34; animation: cue-ripple 6s linear infinite; animation-delay: var(--cue-d, 0s); }
@keyframes cue-ripple { to { stroke-dashoffset: -120; } }
.cue-bob { animation: cue-bob 3.2s ease-in-out infinite; transform-origin: 50% 80%; }
@keyframes cue-bob { 0%, 100% { transform: translateY(0) rotate(-1.5deg); } 50% { transform: translateY(3px) rotate(1.5deg); } }
.cue-paddle { transform-box: fill-box; transform-origin: 50% 20%; animation: cue-paddle 1.6s ease-in-out infinite alternate; }
@keyframes cue-paddle { from { transform: rotate(-14deg); } to { transform: rotate(12deg); } }
.cue-throw { transition: transform 320ms cubic-bezier(0.34, 1.25, 0.64, 1), opacity 320ms ease; }
.cue-dragging { transition: none; }
.cue-out-left { transform: translateX(-130%) rotate(-14deg) !important; opacity: 0; transition: transform 320ms cubic-bezier(0.4, 0, 0.7, 0.2), opacity 320ms ease; }
.cue-out-right { transform: translateX(130%) rotate(14deg) !important; opacity: 0; transition: transform 320ms cubic-bezier(0.4, 0, 0.7, 0.2), opacity 320ms ease; }
.cue-flip { transform-style: preserve-3d; transition: transform 560ms cubic-bezier(0.22, 1, 0.36, 1); }
.cue-flipped { transform: rotateY(180deg); }
.cue-face { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.cue-back { transform: rotateY(180deg); }
.cue-in { animation: cue-in 320ms cubic-bezier(0.34, 1.25, 0.64, 1) both; }
@keyframes cue-in { from { transform: translateY(14px) scale(0.96); opacity: 0; } }
.cue-fill { transition: width 560ms cubic-bezier(0.22, 1, 0.36, 1); }
.cue-mark { animation: cue-mark 320ms cubic-bezier(0.34, 1.25, 0.64, 1) both; }
@keyframes cue-mark { from { transform: scale(0.3); opacity: 0; } }
.cue-shake { animation: cue-shake 320ms ease both; }
@keyframes cue-shake { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.cue-tab { transition: transform 320ms cubic-bezier(0.34, 1.25, 0.64, 1); }
.cue-blob { animation: cue-blob 7s ease-in-out infinite alternate; }
@keyframes cue-blob { to { transform: translate(8px, -6px) scale(1.08); } }
@media (prefers-reduced-motion: reduce) {
  .cue-sway, .cue-ripple, .cue-bob, .cue-paddle, .cue-in, .cue-mark, .cue-shake, .cue-blob { animation: none; }
  .cue-throw, .cue-out-left, .cue-out-right, .cue-flip, .cue-fill, .cue-tab { transition: none; }
}
`;

/* ------------------------------------------------------------ the jungle */

/** A blade-shaped leaf drawn from its stem at 0,0 along +x. */
function Blade({ l, w, fill, rib }: { l: number; w: number; fill: string; rib: string }) {
  return (
    <>
      <path
        d={`M0 0 C ${l * 0.28} ${-w}, ${l * 0.78} ${-w * 0.8}, ${l} 0 C ${l * 0.78} ${w * 0.8}, ${l * 0.28} ${w}, 0 0 Z`}
        fill={fill}
      />
      <path
        d={`M2 0 Q ${l * 0.5} ${-w * 0.08} ${l * 0.94} 0`}
        stroke={rib}
        strokeWidth="1.4"
        fill="none"
      />
    </>
  );
}

/** A palm frond: a curved rachis with leaflets on both sides. */
function Frond({ l, fill }: { l: number; fill: string }) {
  const n = 11;
  return (
    <>
      <path
        d={`M0 0 Q ${l * 0.5} ${-l * 0.12} ${l} ${l * 0.08}`}
        stroke={fill}
        strokeWidth="3"
        fill="none"
      />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 1) / (n + 1);
        const x = l * t;
        const y = -l * 0.12 * 4 * t * (1 - t) * 0.5 + l * 0.08 * t * t;
        const s = (1 - t * 0.6) * l * 0.32;
        return (
          <g key={t}>
            <path
              d={`M${x} ${y} q ${s * 0.2} ${-s * 0.7} ${s * 0.55} ${-s}`}
              stroke={fill}
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={`M${x} ${y} q ${s * 0.35} ${s * 0.5} ${s * 0.7} ${s * 0.8}`}
              stroke={fill}
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );
      })}
    </>
  );
}

/** A monstera-ish leaf from its stem at 0,0, opening along +x. */
function Monstera({ s, fill, rib }: { s: number; fill: string; rib: string }) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M0 0 C 18 -2, 30 -4, 38 -6" stroke={fill} strokeWidth="3" fill="none" />
      <path
        d="M36 -6 C 40 -40, 92 -50, 110 -18 C 124 6, 104 42, 70 40 C 50 38, 36 22, 36 -6 Z"
        fill={fill}
      />
      <path d="M38 -4 Q 72 -2 106 -10" stroke={rib} strokeWidth="2" fill="none" />
      {[
        "M60 -4 L56 -30",
        "M76 -6 L78 -38",
        "M92 -8 L104 -30",
        "M58 0 L54 26",
        "M76 0 L82 32",
        "M94 -4 L108 16",
      ].map((d) => (
        <path key={d} d={d} stroke={rib} strokeWidth="3.2" strokeLinecap="round" />
      ))}
    </g>
  );
}

type Piece = { x: number; y: number; r: number; d: number; a?: number; el: ReactNode };

function Cluster({
  pieces,
  className,
  align,
}: {
  pieces: Piece[];
  className: string;
  align: "xMinYMax" | "xMaxYMax";
}) {
  return (
    <svg
      viewBox="0 0 260 620"
      className={className}
      preserveAspectRatio={`${align} meet`}
      aria-hidden
    >
      {pieces.map((p) => (
        <g key={`${p.x}-${p.y}-${p.r}`} transform={`translate(${p.x} ${p.y}) rotate(${p.r})`}>
          <g
            className="cue-sway"
            style={{ "--cue-d": `${-p.d}s`, "--cue-a": `${p.a ?? 3}deg` } as CSSProperties}
          >
            {p.el}
          </g>
        </g>
      ))}
    </svg>
  );
}

const G1 = "#173D22";
const G2 = "#2F6B3A";
const G3 = "#4C8B3F";
const G4 = "#8DBF4A";

const LEFT: Piece[] = [
  { x: 0, y: 600, r: -64, d: 0.4, a: 2, el: <Frond l={300} fill={G2} /> },
  { x: 0, y: 470, r: -30, d: 1.6, el: <Monstera s={1.25} fill={G3} rib={G2} /> },
  { x: -10, y: 560, r: -52, d: 2.1, el: <Blade l={180} w={26} fill={G2} rib={G3} /> },
  { x: 0, y: 600, r: -26, d: 0.9, el: <Blade l={200} w={30} fill={G3} rib={G4} /> },
  { x: 10, y: 610, r: -78, d: 2.7, a: 4, el: <Blade l={150} w={22} fill={G4} rib={G3} /> },
  { x: 40, y: 610, r: -12, d: 3.3, el: <Frond l={160} fill={G4} /> },
];

const RIGHT: Piece[] = [
  { x: 240, y: 600, r: -116, d: 1.1, a: 2, el: <Frond l={310} fill={G2} /> },
  { x: 240, y: 430, r: 205, d: 2.4, el: <Monstera s={1.2} fill={G2} rib={G1} /> },
  { x: 250, y: 560, r: -140, d: 0.3, el: <Blade l={190} w={28} fill={G3} rib={G4} /> },
  { x: 240, y: 610, r: -104, d: 1.9, a: 4, el: <Blade l={160} w={24} fill={G4} rib={G3} /> },
  { x: 220, y: 612, r: -160, d: 3.0, el: <Frond l={150} fill={G3} /> },
];

function Vines() {
  const vines = [
    { x: 70, len: 92, d: 0.2 },
    { x: 180, len: 130, d: 1.4 },
    { x: 300, len: 60, d: 2.2 },
    { x: 720, len: 70, d: 0.8 },
    { x: 820, len: 128, d: 1.9 },
    { x: 930, len: 96, d: 2.8 },
  ];
  return (
    <svg
      viewBox="0 0 1000 150"
      preserveAspectRatio="xMidYMin slice"
      className="pointer-events-none absolute inset-x-0 top-0 h-[150px] w-full"
      aria-hidden
    >
      <path
        d="M0 0 H1000 V10 Q 840 34 700 14 Q 560 0 420 18 Q 260 38 120 12 Q 50 2 0 16 Z"
        fill={G1}
      />
      {vines.map((v) => (
        <g key={v.x} transform={`translate(${v.x} 6)`}>
          <g
            className="cue-sway"
            style={{ "--cue-d": `${-v.d}s`, "--cue-a": "4deg" } as CSSProperties}
          >
            <path
              d={`M0 0 C 8 ${v.len * 0.35}, -8 ${v.len * 0.7}, 2 ${v.len}`}
              stroke={G2}
              strokeWidth="2.4"
              fill="none"
            />
            {Array.from({ length: Math.floor(v.len / 22) }, (_, i) => {
              const y = 14 + i * 22;
              const side = i % 2 ? 1 : -1;
              return (
                <g key={y} transform={`translate(${side * 1} ${y}) rotate(${side > 0 ? 30 : 150})`}>
                  <Blade l={16} w={5} fill={i % 3 === 0 ? G4 : G3} rib={G2} />
                </g>
              );
            })}
          </g>
        </g>
      ))}
    </svg>
  );
}

function River() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[92px]">
      <svg
        viewBox="0 0 1000 92"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        aria-hidden
      >
        <path d="M0 22 Q 250 8 500 20 T 1000 18 V92 H0 Z" fill="#3FA7A0" />
        <path d="M0 22 Q 250 8 500 20 T 1000 18 V28 Q 750 20 500 30 T 0 30 Z" fill="#2E8C86" />
        {[
          { y: 46, d: 0 },
          { y: 62, d: 2 },
          { y: 78, d: 4 },
        ].map((r) => (
          <path
            key={r.y}
            d={`M-20 ${r.y} Q 250 ${r.y - 4} 500 ${r.y} T 1020 ${r.y}`}
            stroke="#8FD6CD"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            vectorEffect="non-scaling-stroke"
            className="cue-ripple"
            style={{ "--cue-d": `${-r.d}s` } as CSSProperties}
          />
        ))}
      </svg>
      <div className="absolute bottom-[30px] left-[6%] @3xl:left-[16%]">
        <svg viewBox="0 0 110 46" className="cue-bob h-[42px] w-[100px]" aria-hidden>
          <rect x="30" y="16" width="9" height="14" rx="4" fill="#F25C1F" />
          <circle cx="34.5" cy="12" r="5" fill="#E9B98C" />
          <rect x="58" y="16" width="9" height="14" rx="4" fill="#F6C343" />
          <circle cx="62.5" cy="12" r="5" fill="#7A4A2B" />
          <rect x="62" y="5" width="2" height="4" rx="1" fill="#7A4A2B" />
          <g className="cue-paddle">
            <path d="M72 14 L82 40" stroke="#C88A4E" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="83" cy="41" rx="3" ry="5" fill="#C88A4E" />
          </g>
          <path d="M6 28 Q 54 40 104 26 Q 96 40 56 42 Q 16 42 6 28 Z" fill="#8A4B2A" />
          <path d="M10 29 Q 54 38 100 28" stroke="#B26A3C" strokeWidth="2" fill="none" />
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ deck */

type Card = { word: string; meaning: string; example: string; gloss: string };

const DECK: Card[] = [
  {
    word: "a feira",
    meaning: "the street market",
    example: "Vamos à feira no sábado.",
    gloss: "Let's go to the market on Saturday.",
  },
  {
    word: "barato",
    meaning: "cheap",
    example: "Os tomates estão baratos hoje.",
    gloss: "Tomatoes are cheap today.",
  },
  {
    word: "o troco",
    meaning: "the change (money)",
    example: "Pode ficar com o troco.",
    gloss: "You can keep the change.",
  },
  {
    word: "maduro",
    meaning: "ripe",
    example: "Este abacate está maduro?",
    gloss: "Is this avocado ripe?",
  },
  {
    word: "a sacola",
    meaning: "the shopping bag",
    example: "Esqueci a sacola em casa.",
    gloss: "I left the bag at home.",
  },
  {
    word: "o quilo",
    meaning: "a kilo",
    example: "Quanto custa o quilo?",
    gloss: "How much is a kilo?",
  },
  {
    word: "fresco",
    meaning: "fresh",
    example: "O peixe é fresco de hoje.",
    gloss: "The fish is fresh today.",
  },
  {
    word: "a banca",
    meaning: "the stall",
    example: "A banca da esquina é a melhor.",
    gloss: "The corner stall is the best.",
  },
];

const ALL = DECK.map((_, i) => i);

function optionsFor(i: number) {
  const opts = [i, (i + 3) % DECK.length, (i + 5) % DECK.length];
  const k = i % 3;
  return [...opts.slice(k), ...opts.slice(0, k)];
}

/* ------------------------------------------------------------------ shell */

export function CueShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [mode, setMode] = useState<"flip" | "quiz">("flip");
  const [order, setOrder] = useState<number[]>(ALL);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<number[]>([]);
  const [again, setAgain] = useState<number[]>([]);
  const [exit, setExit] = useState<"left" | "right" | null>(null);
  const [dx, setDx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const total = order.length;
  const finished = pos >= total;
  const card = finished ? null : DECK[order[pos]];
  const progress = Math.min(1, pos / total);

  const reset = (next: number[], nextMode = mode) => {
    clearTimeout(timer.current);
    setMode(nextMode);
    setOrder(next);
    setPos(0);
    setFlipped(false);
    setKnown([]);
    setAgain([]);
    setExit(null);
    setDx(0);
    setPicked(null);
  };

  const decide = (dir: "left" | "right") => {
    if (finished || exit) return;
    const id = order[pos];
    if (dir === "right") setKnown((k) => [...k, id]);
    else setAgain((a) => [...a, id]);
    setExit(dir);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(
      () => {
        setPos((p) => p + 1);
        setFlipped(false);
        setExit(null);
        setDx(0);
      },
      reduce ? 0 : 300,
    );
  };

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (exit) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return;
    const d = e.clientX - drag.current.x;
    if (Math.abs(d) > 6) drag.current.moved = true;
    setDx(d);
  };
  const onUp = () => {
    const g = drag.current;
    drag.current = null;
    if (!g) return;
    if (dx > 90) decide("right");
    else if (dx < -90) decide("left");
    else {
      if (!g.moved) setFlipped((f) => !f);
      setDx(0);
    }
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      decide("right");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      decide("left");
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setFlipped((f) => !f);
    }
  };

  const pick = (opt: number) => {
    if (picked !== null || finished) return;
    setPicked(opt);
    const id = order[pos];
    if (opt === id) setKnown((k) => [...k, id]);
    else setAgain((a) => [...a, id]);
  };
  const nextQuestion = () => {
    setPicked(null);
    setPos((p) => p + 1);
  };

  const tilt = Math.max(-12, Math.min(12, dx / 14));

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="cue-css" precedence="medium">
        {CSS}
      </style>

      {/* the jungle */}
      <Vines />
      <Cluster
        align="xMinYMax"
        pieces={LEFT}
        className="pointer-events-none absolute bottom-0 left-0 h-full w-[130px] @xl:w-[190px] @3xl:w-[260px]"
      />
      <Cluster
        align="xMaxYMax"
        pieces={RIGHT}
        className="pointer-events-none absolute right-0 bottom-0 h-full w-[130px] @xl:w-[190px] @3xl:w-[260px]"
      />
      <River />

      <div className="relative z-10 h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <div className="flex min-h-full flex-col items-center px-4 pt-14 pb-10 @xl:pt-16">
          <p
            className="drape-enter rounded-full bg-[#2F6B3A] px-2.5 py-1 font-mono text-[11px] text-[#E8F5A8] dark:bg-[#2F6B3A]"
            style={at(0)}
          >
            Portuguese · At the market
          </p>
          <h2
            className="drape-enter mt-3 text-center font-heading text-[30px] leading-[1.08] font-medium tracking-[-0.015em] @xl:text-[36px] @3xl:text-[40px]"
            style={at(1)}
          >
            Practise a little,
            <br />
            remember a lot
          </h2>

          <div className="mt-6 flex w-full max-w-[400px] items-start justify-center gap-5 @3xl:max-w-[640px]">
            {/* streak panel */}
            <aside
              className="drape-enter relative hidden w-[200px] shrink-0 overflow-hidden rounded-[22px] bg-[#E8F5A8] p-5 text-[#173D22] @3xl:block"
              style={at(2)}
            >
              <span
                aria-hidden
                className="cue-blob absolute top-6 left-6 size-28 rounded-full bg-[#F25C1F] opacity-80 blur-[22px]"
              />
              <p className="relative font-heading text-[64px] leading-none font-semibold">
                {14 + (finished ? 1 : 0)}
              </p>
              <p className="relative mt-1 font-heading text-[22px] leading-tight font-medium">
                day streak
              </p>
              <dl className="relative mt-8 grid gap-2 text-[12px]">
                <div className="flex justify-between border-t border-[#173D22]/15 pt-2">
                  <dt>Words kept</dt>
                  <dd className="font-mono tabular-nums">{312 + known.length}</dd>
                </div>
                <div className="flex justify-between border-t border-[#173D22]/15 pt-2">
                  <dt>Due tomorrow</dt>
                  <dd className="font-mono tabular-nums">{18 + again.length}</dd>
                </div>
              </dl>
            </aside>

            {/* study card */}
            <section
              aria-label="Study card"
              className="drape-enter w-full max-w-[400px] rounded-[16px] bg-white p-[18px] text-[#173D22] shadow-[0_18px_40px_-20px_rgba(10,40,20,0.55)] ring-1 ring-[#173D22]/[0.06]"
              style={at(3)}
            >
              <div className="flex items-center gap-3">
                <span className="h-[5px] flex-1 overflow-hidden rounded-full bg-[#E3EDDC]">
                  <span
                    className="cue-fill block h-full rounded-full bg-[#3E8E3E]"
                    style={{ width: `${progress * 100}%` }}
                  />
                </span>
                <span className="font-mono text-[11px] text-[#4A6A52] tabular-nums">
                  {Math.min(pos + 1, total)} / {total}
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Study mode"
                className="relative mt-3.5 grid h-9 grid-cols-2 rounded-full bg-[#EEF4E8] p-1"
              >
                <span
                  aria-hidden
                  className="cue-tab absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#2F6B3A]"
                  style={{ transform: mode === "quiz" ? "translateX(100%)" : undefined }}
                />
                {(["flip", "quiz"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => mode !== m && reset(order, m)}
                    className={cn(
                      "relative z-[1] rounded-full text-[12px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#F25C1F]",
                      mode === m ? "text-white" : "text-[#2F6B3A] hover:text-[#173D22]",
                    )}
                  >
                    {m === "flip" ? "Flashcards" : "Quiz"}
                  </button>
                ))}
              </div>

              {finished ? (
                <div className="cue-in pt-5 pb-1 text-center">
                  <p className="font-heading text-[26px] leading-tight font-medium">Nice round.</p>
                  <p className="mt-1 text-[13px] text-[#4A6A52]">
                    {total} {total === 1 ? "word" : "words"} reviewed
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <div className="rounded-[10px] border-[1.5px] border-[#3E8E3E] bg-[#EEF7E6] py-3">
                      <p className="font-heading text-[28px] leading-none">{known.length}</p>
                      <p className="mt-1 text-[12px] font-semibold">known</p>
                    </div>
                    <div className="rounded-[10px] border-[1.5px] border-[#F25C1F] bg-[#FFF1EA] py-3">
                      <p className="font-heading text-[28px] leading-none">{again.length}</p>
                      <p className="mt-1 text-[12px] font-semibold">to review</p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => reset(again.length ? again : ALL)}
                      className="drape-press inline-flex h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#173D22] text-[13px] font-semibold transition-colors hover:bg-[#EEF4E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
                    >
                      <RotateCcw className="size-3.5" />
                      {again.length ? `Review ${again.length} again` : "Start over"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        notify(`Saved · ${known.length} words moved to Known`);
                        reset(ALL);
                      }}
                      className="drape-press h-[42px] flex-1 rounded-full bg-[#2F6B3A] text-[13px] font-semibold text-white transition-colors hover:bg-[#275C31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
                    >
                      Save session
                    </button>
                  </div>
                </div>
              ) : mode === "flip" && card ? (
                <>
                  <div key={pos} className="cue-in mt-4 h-[168px]">
                    <button
                      type="button"
                      onClick={(e) => {
                        // assistive tech clicks arrive without a pointer or key press
                        if (e.detail === 0) setFlipped((f) => !f);
                      }}
                      aria-label={`${card.word}. ${flipped ? `Means ${card.meaning}. ` : ""}Press Space to flip, right arrow for got it, left arrow for again.`}
                      onPointerDown={onDown}
                      onPointerMove={onMove}
                      onPointerUp={onUp}
                      onPointerCancel={onUp}
                      onKeyDown={onKey}
                      className={cn(
                        "cue-throw relative block size-full [perspective:1100px] cursor-grab touch-pan-y rounded-[14px] outline-none select-none focus-visible:ring-2 focus-visible:ring-[#F25C1F] focus-visible:ring-offset-2",
                        dx !== 0 && !exit && "cue-dragging",
                        exit === "left" && "cue-out-left",
                        exit === "right" && "cue-out-right",
                      )}
                      style={{ transform: `translateX(${dx}px) rotate(${tilt}deg)` }}
                    >
                      <span
                        className={cn("cue-flip absolute inset-0 block", flipped && "cue-flipped")}
                      >
                        <span className="cue-face absolute inset-0 flex flex-col items-center justify-center rounded-[14px] border-[1.5px] border-[#CFDCC6] bg-[#F7FAF2]">
                          <span className="font-mono text-[10.5px] text-[#4A6A52] uppercase">
                            noun · tap to flip
                          </span>
                          <span className="mt-2 font-heading text-[34px] leading-none font-medium">
                            {card.word}
                          </span>
                        </span>
                        <span className="cue-face cue-back absolute inset-0 flex flex-col items-center justify-center rounded-[14px] border-[1.5px] border-[#3E8E3E] bg-[#EEF7E6] px-5 text-center">
                          <span className="text-[19px] leading-tight font-bold">
                            {card.meaning}
                          </span>
                          <span className="mt-2.5 text-[13px] leading-snug italic">
                            {card.example}
                          </span>
                          <span className="mt-0.5 text-[12px] text-[#4A6A52]">{card.gloss}</span>
                        </span>
                      </span>
                      {dx !== 0 ? (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute top-3 rounded-full px-2 py-0.5 text-[11px] font-bold text-white",
                            dx > 0 ? "left-3 bg-[#3E8E3E]" : "right-3 bg-[#F25C1F]",
                          )}
                          style={{ opacity: Math.min(1, Math.abs(dx) / 90) }}
                        >
                          {dx > 0 ? "Got it" : "Again"}
                        </span>
                      ) : null}
                    </button>
                  </div>
                  <div className="mt-4 flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => decide("left")}
                      className="drape-press inline-flex h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#173D22] text-[13px] font-semibold transition-colors hover:bg-[#EEF4E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
                    >
                      <ArrowLeft className="size-3.5" />
                      Again
                    </button>
                    <button
                      type="button"
                      onClick={() => decide("right")}
                      className="drape-press inline-flex h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#2F6B3A] text-[13px] font-semibold text-white transition-colors hover:bg-[#275C31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
                    >
                      Got it
                      <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                  <p className="mt-2.5 text-center font-mono text-[10.5px] text-[#4A6A52]">
                    space flips · swipe or ← → to sort
                  </p>
                </>
              ) : card ? (
                <div key={pos} className="cue-in mt-4">
                  <div className="rounded-[10px] bg-[#EEF7E6] px-3.5 py-3 text-[14px] leading-snug">
                    What does{" "}
                    <b className="font-heading text-[17px] font-semibold">“{card.word}”</b> mean?
                  </div>
                  <ul className="mt-3 grid gap-2">
                    {optionsFor(order[pos]).map((o, i) => {
                      const right = o === order[pos];
                      const state =
                        picked === null ? "idle" : right ? "right" : picked === o ? "wrong" : "dim";
                      return (
                        <li key={o}>
                          <button
                            type="button"
                            disabled={picked !== null}
                            onClick={() => pick(o)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-[10px] border-[1.5px] px-3.5 py-[11px] text-left text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]",
                              state === "idle" &&
                                "border-[#CFDCC6] hover:border-[#3E8E3E] hover:bg-[#F7FAF2]",
                              state === "right" && "border-[#3E8E3E] bg-[#EEF7E6]",
                              state === "wrong" && "cue-shake border-[#F25C1F] bg-[#FFF1EA]",
                              state === "dim" && "border-[#E3EDDC] text-[#173D22]/60",
                            )}
                          >
                            <span className="w-4 font-bold">{"ABC"[i]}.</span>
                            <span className="flex-1">{DECK[o].meaning}</span>
                            {state === "right" ? (
                              <span className="cue-mark grid size-5 place-items-center rounded-full bg-[#3E8E3E] text-white">
                                <Check className="size-3" strokeWidth={3.5} />
                              </span>
                            ) : null}
                            {state === "wrong" ? (
                              <span className="cue-mark grid size-5 place-items-center rounded-full bg-[#F25C1F] text-white">
                                <X className="size-3" strokeWidth={3.5} />
                              </span>
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <button
                    type="button"
                    onClick={nextQuestion}
                    disabled={picked === null}
                    className="drape-press mt-3.5 inline-flex h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#2F6B3A] text-[13px] font-semibold text-white transition-opacity hover:bg-[#275C31] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
                  >
                    {pos + 1 === total ? "See results" : "Next question"}
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              ) : null}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
