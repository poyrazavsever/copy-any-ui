"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Quire: an e-reader in a three-colour editorial system (greige paper, near-black, signal red)
 * with a book serif. A black library screen with a numbered list and graphic covers, and the
 * reader: numbered tabs, a fanned page stack with a 3D page turn, chapter circles, a theme
 * switch that recolours the reader, and a bookmark ribbon. One page or a spread, by container
 * query.
 */

const CSS = `
.quire-reader {
  transition: background-color 640ms cubic-bezier(0.65, 0, 0.35, 1), color 640ms cubic-bezier(0.65, 0, 0.35, 1);
}
.quire-sheet {
  transition: background-color 640ms cubic-bezier(0.65, 0, 0.35, 1), color 640ms cubic-bezier(0.65, 0, 0.35, 1), transform 340ms cubic-bezier(0.22, 1, 0.36, 1);
}
.quire-stack:hover .quire-back-1 { transform: translate(-14px, 6px) rotate(-4.5deg); }
.quire-stack:hover .quire-back-2 { transform: translate(12px, 4px) rotate(3.5deg); }
.quire-leaf {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  z-index: 5;
  box-shadow: 0 10px 24px rgba(18, 16, 16, 0.18);
}
.quire-flip-next { transform-origin: left center; animation: quire-flip-next 640ms cubic-bezier(0.65, 0, 0.35, 1) forwards; }
@keyframes quire-flip-next {
  from { transform: perspective(1400px) rotateY(0deg); }
  to { transform: perspective(1400px) rotateY(-180deg); }
}
.quire-flip-prev { transform-origin: left center; animation: quire-flip-prev 640ms cubic-bezier(0.65, 0, 0.35, 1) forwards; }
@keyframes quire-flip-prev {
  from { transform: perspective(1400px) rotateY(-180deg); }
  to { transform: perspective(1400px) rotateY(0deg); }
}
.quire-flip-prev-r { transform-origin: right center; animation: quire-flip-prev-r 640ms cubic-bezier(0.65, 0, 0.35, 1) forwards; }
@keyframes quire-flip-prev-r {
  from { transform: perspective(1400px) rotateY(180deg); }
  to { transform: perspective(1400px) rotateY(0deg); }
}
.quire-leaf::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(18, 16, 16, 0.16), transparent 30%);
  animation: quire-shade 640ms cubic-bezier(0.65, 0, 0.35, 1) forwards;
  pointer-events: none;
}
@keyframes quire-shade { 50% { opacity: 1; } from, to { opacity: 0.2; } }
.quire-ribbon { animation: quire-ribbon 340ms cubic-bezier(0.22, 1, 0.36, 1) both; transform-origin: top; }
@keyframes quire-ribbon { from { transform: scaleY(0); } }
.quire-cover { animation: quire-cover 640ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes quire-cover { from { opacity: 0; transform: translateY(8px) scale(0.97); } }
.quire-spine {
  transform: rotate(var(--r)) translateX(var(--x));
  animation: quire-spine 640ms 120ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes quire-spine { from { transform: none; } }
.quire-tab-fill { transition: left 340ms cubic-bezier(0.22, 1, 0.36, 1), background-color 640ms ease; }
.quire-fade { animation: quire-fade 340ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes quire-fade { from { opacity: 0; transform: translateY(4px); } }
.quire-row { transition: color 160ms ease, padding-left 340ms cubic-bezier(0.22, 1, 0.36, 1); }
.quire-row:hover { padding-left: 6px; }
.quire-float { animation: quire-float 6s ease-in-out infinite; }
@keyframes quire-float { 50% { transform: translateY(-5px); } }
@media (prefers-reduced-motion: reduce) {
  .quire-flip-next, .quire-flip-prev, .quire-flip-prev-r, .quire-leaf::after, .quire-ribbon, .quire-cover, .quire-fade, .quire-float, .quire-spine { animation: none; }
  .quire-flip-next, .quire-flip-prev, .quire-flip-prev-r { display: none; }
  .quire-reader, .quire-sheet, .quire-tab-fill, .quire-row { transition: none; }
}
`;

/* -------------------------------------------------------------------- data */

type CoverKind = "eye" | "stripes" | "rooms" | "ferry";

type Book = {
  title: string;
  author: string;
  pages: number;
  chapters: Array<{ name: string; start: number }>;
  epigraph: string;
  cover: CoverKind;
  lines: string[];
};

const BOOKS: Book[] = [
  {
    title: "The Lantern House",
    author: "Ines Varga",
    pages: 212,
    cover: "eye",
    epigraph: "“A house remembers the people who leave it more carefully than those who stay.”",
    chapters: [
      { name: "Arrival", start: 1 },
      { name: "The Locked Room", start: 48 },
      { name: "Tidewater", start: 97 },
      { name: "Letters", start: 151 },
    ],
    lines: [
      "The house stood at the end of the causeway, and at high tide it was an island.",
      "Nobody had lit the lantern in the east window for eleven years, yet every night it burned.",
      "Marta kept the keys on a ribbon around her wrist, all but one.",
      "The stairs counted themselves out loud when you climbed them in the dark.",
      "In the morning the sea had moved the boats again, as if it were tidying up.",
      "She found the letters behind the panelling, tied with string and addressed to no one.",
      "The keyhole in the study door was warm to the touch, like an eye that had just closed.",
      "Her brother said the house was listening, and then he stopped saying anything at all.",
      "By noon the fog had come in so thick that the gulls walked instead of flying.",
      "Each room had a clock, and no two of them agreed about the hour.",
    ],
  },
  {
    title: "Salt Year",
    author: "Tomas Brell",
    pages: 184,
    cover: "stripes",
    epigraph: "“Salt is the sea, made patient.”",
    chapters: [
      { name: "Spring", start: 1 },
      { name: "The Flats", start: 40 },
      { name: "Harvest", start: 88 },
      { name: "Brine", start: 133 },
    ],
    lines: [
      "That was the year the marsh went white and the whole village learned to taste the wind.",
      "My father raked the pans at dawn while the light was still the colour of milk.",
      "We sold salt by the cupful from a blue cart, and people paid in eggs and stories.",
      "The flats cracked into tiles so regular you could have played a game on them.",
      "Anna swore she could tell the hour by how bitter the air had become.",
      "When the rain came in August we stood in the doorway and watched our money dissolve.",
      "Grandmother kept a jar of the first salt of every year, labelled in pencil.",
      "At night the pans held the stars so still that the gulls tried to land on them.",
    ],
  },
  {
    title: "A Short Atlas of Rooms",
    author: "Mira Okonjo",
    pages: 256,
    cover: "rooms",
    epigraph: "“Every room is a map of the hours spent in it.”",
    chapters: [
      { name: "Hallways", start: 1 },
      { name: "Kitchens", start: 64 },
      { name: "Attics", start: 129 },
      { name: "Doors", start: 190 },
    ],
    lines: [
      "A hallway is a sentence a house says before it decides what it means.",
      "Every kitchen I have loved had one drawer that would not close.",
      "The attic keeps the year in the order it was put away, which is never the order it happened.",
      "I measured the room in footsteps and then again in breaths, and the breaths were longer.",
      "Doors are the only furniture that is also a decision.",
      "In the old flat the light arrived at four and sat down on the same chair every day.",
      "A window is an argument between two rooms, one of them outside.",
      "I drew the plan from memory and gave it one more staircase than it had.",
    ],
  },
  {
    title: "Night Ferry",
    author: "Jon Ekdahl",
    pages: 148,
    cover: "ferry",
    epigraph: "“Night is the only country you can cross without a ticket.”",
    chapters: [
      { name: "Departure", start: 1 },
      { name: "Deck Four", start: 37 },
      { name: "The Crossing", start: 74 },
      { name: "Harbour", start: 112 },
    ],
    lines: [
      "The ferry left at ten past midnight, lit like a town that had decided to travel.",
      "On deck four a man was teaching his daughter the names of the lighthouses.",
      "The engines made the cups on the bar shiver in a slow, patient circle.",
      "Somewhere past the breakwater the radio gave up and the sea took over.",
      "I slept in a chair that had been designed by someone who had never slept.",
      "At three the moon came out and laid a road across the water for nobody.",
      "The purser knew every passenger's cabin number and none of their names.",
      "By dawn the coast appeared, first as a rumour, then as a row of cranes.",
    ],
  },
];

type Theme = "paper" | "ink" | "red";

const THEMES: Record<Theme, { label: string; swatch: string; vars: CSSProperties }> = {
  paper: {
    label: "Paper",
    swatch: "#EDE6DA",
    vars: {
      "--q-bg": "#EDE6DA",
      "--q-ink": "#121010",
      "--q-muted": "#554D44",
      "--q-page": "#FBF8F2",
      "--q-page-ink": "#121010",
      "--q-tab": "#121010",
      "--q-tab-ink": "#EDE6DA",
      "--q-line": "rgba(18,16,16,0.22)",
    } as CSSProperties,
  },
  ink: {
    label: "Ink",
    swatch: "#121010",
    vars: {
      "--q-bg": "#121010",
      "--q-ink": "#EDE6DA",
      "--q-muted": "#A99F91",
      "--q-page": "#211D1B",
      "--q-page-ink": "#DDD4C6",
      "--q-tab": "#EDE6DA",
      "--q-tab-ink": "#121010",
      "--q-line": "rgba(237,230,218,0.24)",
    } as CSSProperties,
  },
  red: {
    label: "Red",
    swatch: "#E3241A",
    vars: {
      "--q-bg": "#E3241A",
      "--q-ink": "#FFFFFF",
      "--q-muted": "rgba(255,255,255,0.84)",
      "--q-page": "#FFFFFF",
      "--q-page-ink": "#121010",
      "--q-tab": "#121010",
      "--q-tab-ink": "#FFFFFF",
      "--q-line": "rgba(255,255,255,0.4)",
    } as CSSProperties,
  },
};

const chapterOf = (b: Book, n: number) =>
  b.chapters.reduce((c, ch, i) => (n >= ch.start ? i : c), 0);

/* ------------------------------------------------------------------ covers */

function Cover({ kind, className }: { kind: CoverKind; className?: string }) {
  return (
    <svg viewBox="0 0 120 172" className={className} aria-hidden>
      {kind === "eye" ? (
        <>
          <rect width="120" height="172" fill="#B98A5B" />
          <rect x="0" width="6" height="172" fill="#9C7046" />
          <path d="M20 84 Q 60 44 100 84 Q 60 124 20 84 Z" fill="#EDE6DA" />
          <circle cx="60" cy="84" r="18" fill="#3E6E8E" />
          <circle cx="60" cy="80" r="6" fill="#121010" />
          <path d="M57 82 L 55 96 L 65 96 L 63 82 Z" fill="#121010" />
          <path d="M44 30 Q 60 18 76 30 Q 60 42 44 30 Z" fill="#EDE6DA" />
          <circle cx="60" cy="30" r="5" fill="#E3241A" />
          <path d="M44 140 Q 60 128 76 140 Q 60 152 44 140 Z" fill="#EDE6DA" />
          <circle cx="60" cy="140" r="5" fill="#121010" />
          <text
            x="96"
            y="22"
            fontSize="8"
            fontStyle="italic"
            fill="#121010"
            textAnchor="end"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Varga
          </text>
        </>
      ) : null}
      {kind === "stripes" ? (
        <>
          <rect width="120" height="172" fill="#EDE6DA" />
          <rect x="0" y="0" width="40" height="172" fill="#E3241A" />
          <rect x="40" y="0" width="40" height="110" fill="#E8B92E" />
          <rect x="80" y="0" width="40" height="70" fill="#2B4C9B" />
          <circle cx="80" cy="110" r="22" fill="#121010" />
          <path d="M0 150 H 120 M 0 158 H 120 M 0 166 H 120" stroke="#121010" strokeWidth="3" />
          <text
            x="10"
            y="22"
            fontSize="11"
            fontWeight="700"
            fill="#FFFFFF"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            SALT
          </text>
        </>
      ) : null}
      {kind === "rooms" ? (
        <>
          <rect width="120" height="172" fill="#121010" />
          <path d="M30 150 V 70 A 30 30 0 0 1 90 70 V 150 Z" fill="#EDE6DA" />
          <path d="M42 150 V 84 A 18 18 0 0 1 78 84 V 150 Z" fill="#121010" />
          <path d="M52 150 V 96 A 8 8 0 0 1 68 96 V 150 Z" fill="#E3241A" />
          <rect x="20" y="150" width="80" height="4" fill="#EDE6DA" />
          <circle cx="94" cy="30" r="8" fill="#EDE6DA" />
          <text
            x="14"
            y="30"
            fontSize="9"
            fill="#EDE6DA"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Atlas
          </text>
        </>
      ) : null}
      {kind === "ferry" ? (
        <>
          <rect width="120" height="172" fill="#2B4C9B" />
          <circle cx="86" cy="40" r="14" fill="#E8B92E" />
          <circle cx="92" cy="36" r="12" fill="#2B4C9B" />
          <path d="M24 108 H 96 L 88 122 H 32 Z" fill="#EDE6DA" />
          <rect x="40" y="94" width="34" height="14" fill="#EDE6DA" />
          <rect x="52" y="84" width="6" height="10" fill="#E3241A" />
          {[130, 140, 150, 160].map((y) => (
            <path
              key={y}
              d={`M0 ${y} q 10 -6 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0`}
              stroke="#EDE6DA"
              strokeWidth="2.5"
              fill="none"
              opacity={0.9 - (y - 130) / 60}
            />
          ))}
        </>
      ) : null}
    </svg>
  );
}

/* -------------------------------------------------------------------- page */

function Sheet({
  book,
  n,
  marked,
  className,
}: {
  book: Book;
  n: number;
  marked: boolean;
  className?: string;
}) {
  if (n > book.pages) {
    return <div className={cn("quire-sheet h-full bg-[var(--q-page)]", className)} />;
  }
  const c = chapterOf(book, n);
  const opens = book.chapters[c].start === n;
  const len = book.lines.length;
  const lines = Array.from({ length: 6 }, (_, k) => book.lines[(n * 3 + k) % len]);
  const text = lines.join(" ");
  return (
    <div
      className={cn(
        "quire-sheet relative flex h-full flex-col overflow-hidden bg-[var(--q-page)] px-4 pt-3 pb-4 text-[var(--q-page-ink)]",
        className,
      )}
    >
      <div className="flex justify-between font-sans text-[8.5px] tracking-[0.12em] uppercase opacity-60">
        <span className="truncate">{book.title}</span>
        <span className="tabular-nums">{n}</span>
      </div>
      {marked ? (
        <span
          aria-hidden
          className="quire-ribbon absolute top-0 right-4 h-9 w-3.5 bg-[#E3241A] [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]"
        />
      ) : null}
      {opens ? (
        <div className="mt-5 mb-3">
          <p className="font-sans text-[9px] tracking-[0.14em] uppercase opacity-60">
            Chapter {c + 1}
          </p>
          <p className="mt-1 font-heading text-[17px] leading-tight font-semibold">
            {book.chapters[c].name}
          </p>
        </div>
      ) : null}
      <p
        className={cn(
          "mt-2 hyphens-auto text-justify font-heading text-[11.5px] leading-[1.5]",
          opens &&
            "first-letter:float-left first-letter:mr-1 first-letter:text-[34px] first-letter:leading-[0.9] first-letter:font-semibold",
        )}
      >
        {text}
      </p>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[var(--q-page)] to-transparent"
      />
    </div>
  );
}

/* ------------------------------------------------------------------- shell */

type Turn = { id: number; dir: "next" | "prev"; from: number };

export function QuireShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const [bi, setBi] = useState(0);
  const [pages, setPages] = useState<number[]>(() => [24, 1, 64, 37]);
  const [theme, setTheme] = useState<Theme>("paper");
  const [marks, setMarks] = useState<Set<string>>(() => new Set());
  const [turn, setTurn] = useState<Turn | null>(null);
  const turnId = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const book = BOOKS[bi];
  const n = pages[bi];
  const chapter = chapterOf(book, n);
  const marked = marks.has(`${bi}:${n}`);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const setPage = (to: number, dir: "next" | "prev") => {
    const clamped = Math.min(book.pages, Math.max(1, to));
    if (clamped === n) return;
    const id = ++turnId.current;
    setTurn({ id, dir, from: n });
    setPages((p) => p.map((v, i) => (i === bi ? clamped : v)));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setTurn(null), 660);
  };
  const next = () => setPage(n + 1, "next");
  const prev = () => setPage(n - 1, "prev");

  const keys = useRef({ next, prev });
  keys.current = { next, prev };
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if (e.key === "ArrowRight") keys.current.next();
      else if (e.key === "ArrowLeft") keys.current.prev();
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, []);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 36) return dx < 0 ? next() : prev();
    if (Math.abs(dx) < 6 && Math.abs(e.clientY - d.y) < 6) {
      const r = e.currentTarget.getBoundingClientRect();
      if (e.clientX - r.left > r.width / 2) next();
      else prev();
    }
  };

  const pickBook = (i: number) => {
    if (i === bi) return;
    setTurn(null);
    setBi(i);
  };

  const toggleMark = () => {
    const key = `${bi}:${n}`;
    setMarks((s) => {
      const nx = new Set(s);
      if (nx.has(key)) nx.delete(key);
      else nx.add(key);
      return nx;
    });
    notify(marked ? `Bookmark removed from page ${n}` : `Bookmarked page ${n} of ${book.title}`);
  };

  const focus =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3241A]";
  const t = THEMES[theme];

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="quire-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="h-full overflow-y-auto p-3 @3xl:overflow-hidden @3xl:p-4"
        style={{ scrollbarWidth: "thin" }}
      >
        <div className="flex flex-col gap-3 @3xl:grid @3xl:h-full @3xl:grid-cols-[17.5rem_minmax(0,1fr)]">
          {/* library */}
          <aside
            aria-label="Library"
            className="drape-enter order-2 flex flex-col rounded-[28px] bg-[#121010] px-5 pt-5 pb-5 text-[#EDE6DA] dark:bg-[#1C1918] dark:ring-1 dark:ring-white/10 @3xl:order-1 @3xl:min-h-0"
            style={at(2)}
          >
            <div className="flex items-baseline gap-1">
              <span className="font-heading text-[24px] leading-none font-bold tracking-[-0.02em]">
                Quire
              </span>
              <span aria-hidden className="size-2 bg-[#E3241A]" />
            </div>
            <h3 className="mt-4 text-center font-heading text-[18px] font-semibold">
              Books of the month
            </h3>
            <ol className="mt-2.5">
              {BOOKS.map((b, i) => (
                <li key={b.title} className="border-b border-[#EDE6DA]/20">
                  <button
                    type="button"
                    aria-current={i === bi ? "true" : undefined}
                    onClick={() => pickBook(i)}
                    className={cn(
                      "quire-row flex w-full items-center gap-3 py-2 text-left",
                      i === bi ? "text-[#EDE6DA]" : "text-[#EDE6DA]/60 hover:text-[#EDE6DA]",
                      focus,
                    )}
                  >
                    <span className="w-6 font-sans text-[11px] tabular-nums">0.{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-center font-heading text-[14px]">
                      {b.title}
                    </span>
                    <span
                      className={cn(
                        "grid size-5 place-items-center rounded-full transition-colors",
                        i === bi ? "bg-[#EDE6DA] text-[#121010]" : "border border-current",
                      )}
                    >
                      <ArrowUpRight className="size-3" />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => notify("Twelve new arrivals in the shop this month")}
              className={cn(
                "drape-press mx-auto mt-4 h-8 rounded-full bg-[#E3241A] px-5 font-sans text-[12px] font-medium text-white transition-colors hover:bg-[#C81E15]",
                focus,
              )}
            >
              Explore
            </button>

            <div className="mt-4 flex min-h-0 flex-1 flex-col items-center justify-end">
              <p key={`a${bi}`} className="quire-fade font-heading text-[22px] font-semibold">
                {book.author}
              </p>
              <p className="font-sans text-[11px] text-[#EDE6DA]/60">
                {book.pages} pages · {book.chapters.length} chapters
              </p>
              <div className="mt-3 flex w-full items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous book"
                  onClick={() => pickBook((bi + BOOKS.length - 1) % BOOKS.length)}
                  className={cn(
                    "drape-press grid size-8 place-items-center rounded-full border border-[#EDE6DA]/50 transition-colors hover:bg-[#EDE6DA] hover:text-[#121010]",
                    focus,
                  )}
                >
                  <ArrowLeft className="size-3.5" />
                </button>
                <div
                  key={`c${bi}`}
                  className="quire-fan relative h-[148px] w-[104px] @3xl:h-[164px] @3xl:w-[114px]"
                >
                  {[
                    { c: "#E3241A", r: "9deg", x: "26px" },
                    { c: "#E8B92E", r: "5deg", x: "16px" },
                    { c: "#2B4C9B", r: "2deg", x: "8px" },
                  ].map((s) => (
                    <span
                      key={s.c}
                      aria-hidden
                      className="quire-spine absolute inset-0 origin-bottom-left rounded-[2px]"
                      style={{ background: s.c, "--r": s.r, "--x": s.x } as CSSProperties}
                    />
                  ))}
                  <Cover
                    kind={book.cover}
                    className="quire-cover quire-float relative h-full w-full rounded-[2px] shadow-[0_8px_20px_rgba(0,0,0,0.35)]"
                  />
                </div>
                <button
                  type="button"
                  aria-label="Next book"
                  onClick={() => pickBook((bi + 1) % BOOKS.length)}
                  className={cn(
                    "drape-press grid size-8 place-items-center rounded-full border border-[#EDE6DA]/50 transition-colors hover:bg-[#EDE6DA] hover:text-[#121010]",
                    focus,
                  )}
                >
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>
          </aside>

          {/* reader */}
          <section
            aria-label={`Reading ${book.title}`}
            className="quire-reader drape-enter order-1 flex min-h-[36rem] flex-col rounded-[28px] bg-[var(--q-bg)] px-4 pt-4 pb-4 text-[var(--q-ink)] @xl:px-6 @3xl:order-2 @3xl:min-h-0"
            style={{ ...t.vars, ...at(1) }}
          >
            {/* top bar */}
            <div className="flex items-center gap-2">
              <div role="tablist" aria-label="Books" className="relative flex gap-1">
                <span
                  aria-hidden
                  className="quire-tab-fill absolute top-0 h-[26px] w-[38px] rounded-full bg-[var(--q-tab)]"
                  style={{ left: bi * 42 }}
                />
                {BOOKS.map((b, i) => (
                  <button
                    key={b.title}
                    type="button"
                    role="tab"
                    aria-selected={i === bi}
                    aria-label={b.title}
                    onClick={() => pickBook(i)}
                    className={cn(
                      "relative h-[26px] w-[38px] rounded-full font-sans text-[11px] font-medium tabular-nums transition-colors",
                      i === bi
                        ? "text-[var(--q-tab-ink)]"
                        : "border border-[var(--q-line)] hover:border-[var(--q-ink)]",
                      focus,
                    )}
                  >
                    0.{i + 1}
                  </button>
                ))}
              </div>
              <div
                role="radiogroup"
                aria-label="Reading theme"
                className="ml-auto flex items-center gap-1.5"
              >
                {(Object.keys(THEMES) as Theme[]).map((k) => (
                  // biome-ignore lint/a11y/useSemanticElements: small swatch buttons acting as radios
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={theme === k}
                    aria-label={`${THEMES[k].label} theme`}
                    onClick={() => setTheme(k)}
                    className={cn(
                      "drape-press size-[18px] rounded-full border border-[var(--q-line)] transition-shadow",
                      theme === k &&
                        "ring-2 ring-[var(--q-ink)] ring-offset-2 ring-offset-[var(--q-bg)]",
                      focus,
                    )}
                    style={{ background: THEMES[k].swatch }}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-pressed={marked}
                onClick={toggleMark}
                className={cn(
                  "drape-press ml-2 flex h-[26px] items-center gap-1.5 rounded-full pr-1 pl-2.5 font-sans text-[11px] font-medium transition-colors hover:bg-[var(--q-line)]",
                  focus,
                )}
              >
                <span className="hidden @xl:inline">{marked ? "Bookmarked" : "Bookmark"}</span>
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded-full text-white transition-colors",
                    theme === "red" ? "bg-[#121010]" : "bg-[#E3241A]",
                  )}
                >
                  <Bookmark className={cn("size-3", marked && "fill-current")} />
                </span>
              </button>
            </div>

            {/* epigraph */}
            <p
              key={`e${bi}`}
              className="quire-fade mt-4 max-w-[34rem] font-heading text-[13px] leading-snug italic text-[var(--q-muted)]"
            >
              {book.epigraph}
            </p>

            {/* the stack */}
            <div className="relative mt-4 flex flex-1 items-center justify-center py-2">
              <div
                className="quire-stack relative flex h-[290px] cursor-pointer touch-pan-y select-none @3xl:h-[270px] @4xl:h-[300px]"
                onPointerDown={onDown}
                onPointerUp={onUp}
                onPointerCancel={() => {
                  drag.current = null;
                }}
              >
                <div
                  aria-hidden
                  className="quire-sheet quire-back-1 absolute inset-0 -translate-x-2 translate-y-1 -rotate-3 bg-[var(--q-page)] opacity-80 shadow-[0_6px_14px_rgba(18,16,16,0.16)]"
                />
                <div
                  aria-hidden
                  className="quire-sheet quire-back-2 absolute inset-0 translate-x-2 translate-y-0.5 rotate-2 bg-[var(--q-page)] opacity-90 shadow-[0_6px_14px_rgba(18,16,16,0.16)]"
                />
                {/* left / single page */}
                <div className="relative w-[200px] shadow-[0_8px_20px_rgba(18,16,16,0.18)] @4xl:w-[210px]">
                  <Sheet book={book} n={n} marked={marked} />
                  {turn?.dir === "next" ? (
                    <div key={turn.id} className="quire-leaf quire-flip-next @4xl:hidden">
                      <Sheet book={book} n={turn.from} marked={false} />
                    </div>
                  ) : null}
                  {turn?.dir === "prev" ? (
                    <>
                      <div key={turn.id} className="quire-leaf quire-flip-prev @4xl:hidden">
                        <Sheet book={book} n={n} marked={marked} />
                      </div>
                      <div
                        key={`r${turn.id}`}
                        className="quire-leaf quire-flip-prev-r hidden @4xl:block"
                      >
                        <Sheet book={book} n={n} marked={marked} />
                      </div>
                    </>
                  ) : null}
                </div>
                {/* right page of the spread, wide frames only */}
                <div className="relative hidden w-[210px] border-l border-black/10 shadow-[0_8px_20px_rgba(18,16,16,0.18)] @4xl:block">
                  <Sheet book={book} n={n + 1} marked={marks.has(`${bi}:${n + 1}`)} />
                  {turn?.dir === "next" ? (
                    <div key={turn.id} className="quire-leaf quire-flip-next">
                      <Sheet book={book} n={turn.from + 1} marked={false} />
                    </div>
                  ) : null}
                </div>
                <span className="absolute -bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#121010] px-3 py-1 font-mono text-[11px] text-[#EDE6DA] tabular-nums">
                  {n}/{book.pages}
                </span>
              </div>
            </div>

            {/* title + controls */}
            <div className="mt-5 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p
                  key={`t${bi}`}
                  className="quire-fade truncate font-heading text-[20px] leading-tight font-semibold @xl:text-[24px]"
                >
                  {book.title}
                </p>
                <p className="font-sans text-[11px] text-[var(--q-muted)]">
                  {book.author} · {book.pages} pages
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={n <= 1}
                  onClick={prev}
                  className={cn(
                    "drape-press grid size-8 place-items-center rounded-full border border-[var(--q-line)] transition-colors hover:border-[var(--q-ink)] disabled:opacity-40",
                    focus,
                  )}
                >
                  <ArrowLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next page"
                  disabled={n >= book.pages}
                  onClick={next}
                  className={cn(
                    "drape-press grid size-8 place-items-center rounded-full border border-[var(--q-line)] transition-colors hover:border-[var(--q-ink)] disabled:opacity-40",
                    focus,
                  )}
                >
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 border-t border-[var(--q-line)] pt-3">
              <span className="font-sans text-[11px] font-medium">Content</span>
              <ol className="flex flex-1 items-center gap-2 overflow-hidden">
                {book.chapters.map((ch, i) => (
                  <li key={ch.name} className="flex min-w-0 items-center gap-1.5">
                    <button
                      type="button"
                      aria-current={i === chapter ? "true" : undefined}
                      aria-label={`Chapter ${i + 1}: ${ch.name}`}
                      onClick={() => setPage(ch.start, ch.start > n ? "next" : "prev")}
                      className={cn(
                        "drape-press grid size-[26px] shrink-0 place-items-center rounded-full border font-sans text-[11px] tabular-nums transition-colors",
                        i === chapter
                          ? "border-[var(--q-tab)] bg-[var(--q-tab)] text-[var(--q-tab-ink)]"
                          : "border-[var(--q-line)] hover:border-[var(--q-ink)]",
                        focus,
                      )}
                    >
                      {i + 1}
                    </button>
                    <span
                      className={cn(
                        "hidden truncate font-sans text-[11px] @4xl:inline",
                        i === chapter ? "" : "text-[var(--q-muted)]",
                      )}
                    >
                      {ch.name}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
