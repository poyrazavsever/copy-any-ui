"use client";

import { ArrowUpRight, Check, Loader2, Play, Plus } from "lucide-react";
import {
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Marquee: the home page of a small design studio, built like a title sequence. A giant serif
 * headline whose last word rolls, a tomato band of project names gliding past (slows under the
 * pointer), and a numbered work list whose rows throw a lagging, tilting preview card after
 * the cursor. On touch, a row opens its preview inline.
 */

const CSS = `
.marquee-mask { display: block; overflow: hidden; padding-bottom: 0.06em; margin-bottom: -0.06em; }
.marquee-rise { display: block; animation: marquee-rise 900ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes marquee-rise {
  from { transform: translateY(105%) skewY(4deg); }
}
.marquee-word { transition: transform 520ms cubic-bezier(0.76, 0, 0.24, 1); }
.marquee-word[data-still-word] { transition: none; }
.marquee-band-in { animation: marquee-band-in 1100ms cubic-bezier(0.16, 1, 0.3, 1) 380ms both; }
@keyframes marquee-band-in {
  from { transform: translateX(18%) rotate(-1.5deg); opacity: 0; }
  to { transform: translateX(0) rotate(-1.5deg); opacity: 1; }
}
.marquee-spin { animation: marquee-spin 6s linear infinite; }
@keyframes marquee-spin { to { transform: rotate(360deg); } }
.marquee-live { animation: marquee-live 1.8s ease-in-out infinite; }
@keyframes marquee-live { 50% { opacity: 0.25; } }
.marquee-colon { animation: marquee-colon 1s steps(1, end) infinite; }
@keyframes marquee-colon { 50% { opacity: 0.2; } }
.marquee-swap { transition: transform 520ms cubic-bezier(0.76, 0, 0.24, 1); }
.marquee-cta:hover .marquee-swap, .marquee-cta:focus-visible .marquee-swap { transform: translateY(-50%); }
.marquee-arrow { transition: transform 520ms cubic-bezier(0.76, 0, 0.24, 1); }
.marquee-cta:hover .marquee-arrow { transform: translate(120%, -120%); }
.marquee-arrow-2 { transform: translate(-120%, 120%); transition: transform 520ms cubic-bezier(0.76, 0, 0.24, 1); }
.marquee-cta:hover .marquee-arrow-2 { transform: translate(0, 0); }
.marquee-row-name { transition: transform 520ms cubic-bezier(0.76, 0, 0.24, 1); }
.marquee-row:hover .marquee-row-name, .marquee-row:focus-visible .marquee-row-name,
.marquee-row[aria-expanded="true"] .marquee-row-name { transform: translateX(14px); }
.marquee-rule { transform: scaleX(0); transform-origin: left; transition: transform 520ms cubic-bezier(0.76, 0, 0.24, 1); }
.marquee-row:hover .marquee-rule, .marquee-row:focus-visible .marquee-rule,
.marquee-row[aria-expanded="true"] .marquee-rule { transform: scaleX(1); }
.marquee-fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 520ms cubic-bezier(0.76, 0, 0.24, 1); }
.marquee-fold[data-open="true"] { grid-template-rows: 1fr; }
.marquee-plus { transition: transform 520ms cubic-bezier(0.76, 0, 0.24, 1); }
.marquee-float {
  opacity: 0; scale: 0.6;
  transition: opacity 180ms cubic-bezier(0.2, 0.8, 0.2, 1), scale 520ms cubic-bezier(0.16, 1, 0.3, 1);
}
.marquee-float[data-on="true"] { opacity: 1; scale: 1; }
.marquee-reveal { animation: marquee-reveal 520ms cubic-bezier(0.76, 0, 0.24, 1) both; }
@keyframes marquee-reveal {
  from { clip-path: inset(100% 0 0 0); }
  to { clip-path: inset(0 0 0 0); }
}
.marquee-drift { animation: marquee-drift 7s ease-in-out infinite alternate; }
@keyframes marquee-drift {
  to { transform: translate(-8%, 6%) rotate(8deg); }
}
.marquee-flash { animation: marquee-flash 1400ms ease-out both; }
@keyframes marquee-flash {
  from { background: color-mix(in oklab, var(--primary) 24%, transparent); }
}
.marquee-focus:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) {
  .marquee-rise, .marquee-band-in, .marquee-spin, .marquee-live, .marquee-colon, .marquee-reveal,
  .marquee-drift, .marquee-flash { animation: none; }
  .marquee-word, .marquee-swap, .marquee-arrow, .marquee-arrow-2, .marquee-row-name, .marquee-rule,
  .marquee-fold, .marquee-plus, .marquee-float { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Kind = "Identity" | "Film" | "Product" | "Type";

const WORK: Array<{ n: string; name: string; kind: Kind; year: string; note: string }> = [
  {
    n: "01",
    name: "Halden Ferries",
    kind: "Identity",
    year: "2026",
    note: "A fleet livery and a wave-stripe system for a fjord ferry line.",
  },
  {
    n: "02",
    name: "Nocturne Radio",
    kind: "Film",
    year: "2026",
    note: "Twelve station idents built from a single ring of sound.",
  },
  {
    n: "03",
    name: "Kiln Type",
    kind: "Type",
    year: "2025",
    note: "A warm display serif with fired, slightly uneven terminals.",
  },
  {
    n: "04",
    name: "Pell & Moss",
    kind: "Identity",
    year: "2025",
    note: "Packaging for a garden tool maker, arched like a potting shed.",
  },
  {
    n: "05",
    name: "Meridian Rail",
    kind: "Product",
    year: "2025",
    note: "A ticket app that fits a whole journey on one screen.",
  },
  {
    n: "06",
    name: "Sable Wines",
    kind: "Film",
    year: "2024",
    note: "A slow pour, shot in one take, for a small cellar's launch.",
  },
];

const FILTERS: Array<"All" | Kind> = ["All", "Identity", "Film", "Product", "Type"];
const WORDS = ["brands.", "films.", "tools.", "type."];

/* ------------------------------------------------------------------- art */

/** Each project as a small abstract composition. Colours stay inside the card. */
function Art({ i, className }: { i: number; className?: string }) {
  const frame = "relative overflow-hidden";
  const arts: ReactNode[] = [
    <div key="a" className={cn(frame, "bg-[#1B2A6B]")}>
      <div className="absolute inset-x-0 bottom-0 h-[46%] bg-[repeating-linear-gradient(180deg,#FF4D2E_0_6px,transparent_6px_14px)]" />
      <div className="marquee-drift absolute top-[16%] left-[32%] size-[44%] rounded-full bg-[#F3EEE3]" />
      <div className="absolute inset-x-0 top-[54%] h-[10%] bg-[#1B2A6B]" />
    </div>,
    <div key="b" className={cn(frame, "bg-[#2A1240]")}>
      <div className="marquee-drift absolute -top-[30%] -left-[20%] size-[120%] rounded-full bg-[repeating-radial-gradient(circle,#FF8FB1_0_3px,transparent_3px_14px)]" />
      <div className="absolute right-[10%] bottom-[12%] flex h-[30%] items-end gap-[5%]">
        {[40, 90, 60, 100, 30].map((h) => (
          <span key={h} className="w-2 bg-[#F3EEE3]" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>,
    <div key="c" className={cn(frame, "bg-[#EFE6D2]")}>
      <span className="absolute bottom-[-12%] left-[6%] font-heading text-[150px] leading-none text-[#0A0908] italic">
        Aa
      </span>
      <div className="marquee-drift absolute top-[12%] right-[12%] size-[22%] bg-[#FF4D2E]" />
    </div>,
    <div key="d" className={cn(frame, "bg-[#2F5D3A]")}>
      <div className="absolute bottom-0 left-[18%] h-[70%] w-[46%] rounded-t-full bg-[#E3B23C]" />
      <div className="absolute bottom-0 left-[30%] h-[38%] w-[22%] rounded-t-full bg-[#2F5D3A]" />
      <div className="marquee-drift absolute top-[14%] right-[14%] size-[16%] rounded-full bg-[#F3EEE3]" />
    </div>,
    <div key="e" className={cn(frame, "bg-[#E8E4DA]")}>
      <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,#0A0908_0_2px,transparent_2px_18px)] opacity-80" />
      <div className="marquee-drift absolute top-[20%] left-[24%] size-[52%] rounded-full bg-[#FFD23F]" />
      <div className="absolute right-[8%] bottom-[10%] h-[12%] w-[40%] bg-[#0A0908]" />
    </div>,
    <div key="f" className={cn(frame, "bg-[#5B0F1A]")}>
      <div className="absolute inset-0 bg-[conic-gradient(from_200deg_at_70%_60%,#5B0F1A,#A3243A,#5B0F1A)]" />
      <div className="marquee-drift absolute top-[18%] left-[18%] h-[64%] w-[34%] rounded-[50%] border-2 border-[#F3EEE3]" />
    </div>,
  ];
  return (
    <div aria-hidden className={cn("aspect-[4/3] w-full [&>div]:size-full", className)}>
      {arts[i % arts.length]}
    </div>
  );
}

/* ---------------------------------------------------------------- pieces */

function useStill(ref: RefObject<HTMLElement | null>) {
  const [still, setStill] = useState(true);
  useEffect(() => {
    const el = ref.current;
    setStill(
      !el ||
        el.closest("[data-still]") !== null ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }, [ref]);
  return still;
}

function Clock() {
  const ref = useRef<HTMLSpanElement>(null);
  const [time, setTime] = useState<string[] | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Lisbon",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => setTime(fmt.format(new Date()).split(":"));
    tick();
    if (ref.current?.closest("[data-still]")) return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const [h, m, s] = time ?? ["--", "--", "--"];
  return (
    <span
      ref={ref}
      className="flex items-center gap-2 font-mono text-[11px] tracking-wide tabular-nums"
    >
      <span className="text-muted-foreground">LIS</span>
      <span>
        <span className="sr-only">Lisbon time </span>
        {h}
        <span className="marquee-colon">:</span>
        {m}
        <span className="hidden @xl:inline">
          <span className="text-muted-foreground">:</span>
          {s}
        </span>
      </span>
    </span>
  );
}

function Roller() {
  const ref = useRef<HTMLButtonElement>(null);
  const still = useStill(ref);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (still || hold) return;
    const id = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2400);
    return () => clearInterval(id);
  }, [still, hold]);
  const W = WORDS.length;
  return (
    <button
      ref={ref}
      type="button"
      aria-label={`${WORDS[i]} Show the next word`}
      onClick={() => setI((n) => (n + 1) % W)}
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      className="cursor-pointer text-left align-baseline text-primary italic outline-none focus-visible:text-foreground"
    >
      <span className="relative inline-grid pr-[0.1em] pb-[0.08em] [clip-path:inset(0_-0.3em)]">
        {WORDS.map((w, k) => {
          const rel = (k - i + W) % W;
          const y = rel === 0 ? 0 : rel === W - 1 ? -110 : 110;
          return (
            <span
              key={w}
              aria-hidden
              data-still-word={rel !== 0 && rel !== W - 1 ? "" : undefined}
              className="marquee-word [grid-area:1/1]"
              style={{ transform: `translateY(${y}%)` }}
            >
              {w}
            </span>
          );
        })}
      </span>
    </button>
  );
}

function Asterisk() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="marquee-spin mx-4 size-5 shrink-0 @xl:mx-6">
      {[0, 60, 120].map((r) => (
        <rect
          key={r}
          x="10.5"
          y="1"
          width="3"
          height="22"
          fill="currentColor"
          transform={`rotate(${r} 12 12)`}
        />
      ))}
    </svg>
  );
}

function Band({ onPick }: { onPick: (i: number) => void }) {
  const box = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const slow = useRef(false);
  const [slowed, setSlowed] = useState(false);

  useEffect(() => {
    const root = box.current;
    const el = track.current;
    if (!root || !el) return;
    if (
      root.closest("[data-still]") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      el.style.transform = "translate3d(-120px,0,0)";
      return;
    }
    let half = el.scrollWidth / 2;
    const ro = new ResizeObserver(() => {
      half = el.scrollWidth / 2;
    });
    ro.observe(el);
    let x = -120;
    let v = 1;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      v += ((slow.current ? 0.16 : 1) - v) * 0.05;
      x -= v * dt * 0.065;
      if (half > 0 && -x >= half) x += half;
      el.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const set = (on: boolean) => {
    slow.current = on;
    setSlowed(on);
  };

  return (
    <div className="relative -mx-[3%] py-6">
      <section
        ref={box}
        aria-label="Selected projects"
        onPointerEnter={() => set(true)}
        onPointerLeave={() => set(false)}
        onFocus={() => set(true)}
        onBlur={() => set(false)}
        className="marquee-band-in overflow-hidden bg-primary py-3 text-primary-foreground @xl:py-4"
        style={{ transform: "rotate(-1.5deg)" }}
      >
        <div ref={track} className="flex w-max will-change-transform">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0">
              {[...WORK, ...WORK].map((w, k) => (
                <li key={`${w.n}-${k < WORK.length ? "a" : "b"}`} className="flex items-center">
                  <button
                    type="button"
                    tabIndex={copy === 0 && k < WORK.length ? 0 : -1}
                    onClick={() => onPick(k % WORK.length)}
                    className="font-heading text-[26px] leading-none whitespace-nowrap italic decoration-1 underline-offset-[6px] outline-none hover:underline focus-visible:underline @xl:text-[34px]"
                  >
                    {w.name}
                  </button>
                  <Asterisk />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>
      <p
        aria-live="polite"
        className={cn(
          "mt-4 px-[3%] text-right font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase transition-opacity duration-200",
          slowed ? "opacity-100" : "opacity-0",
        )}
      >
        {slowed ? "Slowed down · pick a name to jump to it" : ""}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------- work list */

function WorkList({
  pick,
  scroller,
}: {
  pick: { i: number; n: number } | null;
  scroller: RefObject<HTMLDivElement | null>;
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [hover, setHover] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [flash, setFlash] = useState<{ i: number; n: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const rows = useRef<Array<HTMLLIElement | null>>([]);
  const p = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0, fine: false, still: false });

  useEffect(() => {
    const s = p.current;
    s.fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    s.still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(s.raf);
  }, []);

  // a name picked in the band: show everything, open that row, scroll to it
  useEffect(() => {
    if (!pick) return;
    setFilter("All");
    setOpen(pick.i);
    setFlash(pick);
    const id = setTimeout(() => {
      const row = rows.current[pick.i];
      const sc = scroller.current;
      if (!row || !sc) return;
      const top =
        row.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 24;
      sc.scrollTo({
        top,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }, 60);
    return () => clearTimeout(id);
  }, [pick, scroller]);

  const place = () => {
    const s = p.current;
    const el = card.current;
    if (!el) return;
    const dx = s.tx - s.x;
    const dy = s.ty - s.y;
    const k = s.still ? 1 : 0.13;
    s.x += dx * k;
    s.y += dy * k;
    const tilt = Math.max(-12, Math.min(12, dx * 0.09));
    el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${tilt}deg)`;
    s.raf = Math.abs(dx) + Math.abs(dy) > 0.4 ? requestAnimationFrame(place) : 0;
  };

  const move = (e: ReactPointerEvent) => {
    const s = p.current;
    const b = box.current?.getBoundingClientRect();
    if (!b || !s.fine) return;
    s.tx = e.clientX - b.left;
    s.ty = e.clientY - b.top;
    if (hover === null) {
      s.x = s.tx;
      s.y = s.ty;
    }
    if (!s.raf) s.raf = requestAnimationFrame(place);
  };

  const shown = WORK.map((w, i) => ({ w, i })).filter(
    ({ w }) => filter === "All" || w.kind === filter,
  );
  const count = (f: (typeof FILTERS)[number]) =>
    f === "All" ? WORK.length : WORK.filter((w) => w.kind === f).length;

  return (
    <section aria-labelledby="marquee-work" className="px-5 pb-10 @3xl:px-10">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b pb-4">
        <h2
          id="marquee-work"
          className="drape-enter font-heading text-[34px] leading-none @xl:text-[44px]"
          style={at(6)}
        >
          Selected work
        </h2>
        <fieldset className="drape-enter m-0 -mx-1 flex flex-wrap gap-1 border-0 p-0" style={at(7)}>
          <legend className="sr-only">Filter by discipline</legend>
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => {
                setFilter(f);
                setOpen(null);
              }}
              className={cn(
                "marquee-focus drape-press flex h-9 items-start gap-0.5 rounded-[2px] px-2.5 pt-2 text-[12px] font-medium tracking-[0.04em] uppercase transition-colors",
                filter === f
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f}
              <sup className="font-mono text-[9px] tabular-nums">{count(f)}</sup>
            </button>
          ))}
        </fieldset>
      </div>

      <div
        ref={box}
        className="relative"
        onPointerMove={move}
        onPointerLeave={() => setHover(null)}
      >
        <ul key={filter}>
          {shown.map(({ w, i }, k) => {
            const isOpen = open === i;
            return (
              <li
                key={w.n}
                ref={(el) => {
                  rows.current[i] = el;
                }}
                className={cn("drape-enter border-b", flash?.i === i && "marquee-flash")}
                style={at(8 + k)}
                onAnimationEnd={(e) => {
                  if (e.animationName === "marquee-flash") setFlash(null);
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`marquee-row-${w.n}`}
                  onPointerEnter={() => setHover(i)}
                  onFocus={() => setHover(null)}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="marquee-row marquee-focus relative grid min-h-16 w-full grid-cols-[2.25rem_1fr_auto] items-center gap-x-3 py-3 text-left @2xl:grid-cols-[3rem_1fr_9rem_4rem_1.5rem] @2xl:py-4"
                >
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {w.n}
                  </span>
                  <span className="marquee-row-name min-w-0">
                    <span className="block truncate font-heading text-[26px] leading-[1.05] @xl:text-[32px]">
                      {w.name}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-muted-foreground @2xl:hidden">
                      {w.kind} · {w.year}
                    </span>
                  </span>
                  <span className="hidden text-[12px] font-medium tracking-[0.04em] text-muted-foreground uppercase @2xl:block">
                    {w.kind}
                  </span>
                  <span className="hidden font-mono text-[11px] text-muted-foreground tabular-nums @2xl:block">
                    {w.year}
                  </span>
                  <Plus
                    aria-hidden
                    className="marquee-plus size-4 justify-self-end"
                    style={{ transform: isOpen ? "rotate(45deg)" : undefined }}
                  />
                  <span
                    aria-hidden
                    className="marquee-rule absolute inset-x-0 -bottom-px h-px bg-primary"
                  />
                </button>
                <div id={`marquee-row-${w.n}`} className="marquee-fold" data-open={isOpen}>
                  <div className="min-h-0 overflow-hidden">
                    <div className="grid gap-4 pt-1 pb-5 @2xl:grid-cols-[3rem_16rem_1fr] @2xl:gap-x-3">
                      <span className="hidden @2xl:block" />
                      {isOpen ? (
                        <Art i={i} className="marquee-reveal max-w-[20rem] rounded-[2px]" />
                      ) : (
                        <div className="aspect-[4/3] max-w-[20rem]" />
                      )}
                      <div className="flex flex-col items-start gap-3 @2xl:pl-6">
                        <p className="max-w-[34ch] text-[15px] leading-snug">{w.note}</p>
                        <button
                          type="button"
                          tabIndex={isOpen ? 0 : -1}
                          className="marquee-focus group inline-flex items-center gap-1 border-b border-foreground/40 pb-0.5 text-[12px] font-medium tracking-[0.04em] uppercase transition-colors hover:border-primary hover:text-primary"
                        >
                          Read the case
                          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* the card that follows the pointer */}
        <div
          ref={card}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-10 hidden @2xl:block"
        >
          <div
            className="marquee-float -translate-y-1/2 translate-x-[30%]"
            data-on={hover !== null && hover !== open}
          >
            {hover !== null ? (
              <div key={hover} className="marquee-reveal w-[15rem] overflow-hidden rounded-[2px]">
                <Art i={hover} />
                <div className="flex items-center justify-between bg-foreground px-2.5 py-1.5 font-mono text-[10px] text-background uppercase">
                  <span>{WORK[hover].name}</span>
                  <span>{WORK[hover].year}</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- cta */

function StartButton() {
  const notify = useContext(NotifyContext);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const label = state === "busy" ? "Sending brief" : state === "done" ? "Brief sent" : null;
  return (
    <button
      type="button"
      aria-live="polite"
      onClick={() => {
        if (state !== "idle") return;
        setState("busy");
        timers.current.push(
          window.setTimeout(() => {
            setState("done");
            notify("Brief received. We reply within a working day.");
            timers.current.push(window.setTimeout(() => setState("idle"), 1800));
          }, 900),
        );
      }}
      className="marquee-cta marquee-focus drape-press inline-flex h-12 items-center gap-3 rounded-[2px] bg-primary pr-4 pl-5 text-[13px] font-medium tracking-[0.04em] text-primary-foreground uppercase"
    >
      {label ? (
        <span key={state} className="drape-swap inline-flex items-center gap-2">
          {state === "busy" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Check className="size-4" />
          )}
          {label}
        </span>
      ) : (
        <>
          <span className="relative h-[1.2em] overflow-hidden leading-[1.2em]">
            <span className="marquee-swap block">
              <span className="block">Start a project</span>
              <span aria-hidden className="block">
                Start a project
              </span>
            </span>
          </span>
          <span aria-hidden className="relative size-4 overflow-hidden">
            <ArrowUpRight className="marquee-arrow absolute inset-0 size-4" />
            <ArrowUpRight className="marquee-arrow-2 absolute inset-0 size-4" />
          </span>
        </>
      )}
    </button>
  );
}

/* -------------------------------------------------------------------- hero */

export function MarqueeShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState<{ i: number; n: number } | null>(null);
  const picks = useRef(0);

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="marquee-css" precedence="medium">
        {CSS}
      </style>
      <div
        ref={scroller}
        className="h-full overflow-x-hidden overflow-y-auto"
        style={{ scrollbarWidth: "thin" }}
      >
        <header className="drape-enter flex items-center gap-6 px-5 py-4 @3xl:px-10" style={at(0)}>
          <button
            type="button"
            className="marquee-focus flex items-baseline gap-1.5 font-heading text-[24px] leading-none italic"
          >
            Offcut
            <span className="font-sans text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase not-italic">
              Studio
            </span>
          </button>
          <nav
            aria-label="Main"
            className="hidden gap-5 text-[12px] font-medium tracking-[0.04em] text-muted-foreground uppercase @2xl:flex"
          >
            {["Work", "Studio", "Journal"].map((l) => (
              <button
                type="button"
                key={l}
                className="marquee-focus transition-colors hover:text-foreground"
              >
                {l}
              </button>
            ))}
          </nav>
          <span className="ml-auto">
            <Clock />
          </span>
        </header>

        <section className="grid gap-6 px-5 pt-6 pb-2 @3xl:grid-cols-[1fr_17rem] @3xl:items-end @3xl:gap-10 @3xl:px-10 @3xl:pt-10">
          <h1 className="font-heading text-[50px] leading-[0.92] tracking-[-0.02em] @xl:text-[76px] @3xl:text-[96px] @4xl:text-[112px]">
            <span className="marquee-mask">
              <span className="marquee-rise" style={{ animationDelay: "60ms" }}>
                Small studio,
              </span>
            </span>
            <span className="marquee-mask">
              <span className="marquee-rise" style={{ animationDelay: "180ms" }}>
                loud <Roller />
              </span>
            </span>
          </h1>
          <div className="flex flex-col items-start gap-5 @3xl:pb-3">
            <p className="drape-enter max-w-[34ch] text-[15px] text-muted-foreground" style={at(3)}>
              Six people in Lisbon and Oslo making identities, motion and product for teams who
              would rather be remembered than liked.
            </p>
            <div className="drape-enter flex flex-wrap items-center gap-4" style={at(4)}>
              <StartButton />
              <button
                type="button"
                className="marquee-focus group inline-flex h-12 items-center gap-2 text-[12px] font-medium tracking-[0.04em] uppercase"
              >
                <span className="grid size-8 place-items-center rounded-full border border-foreground/40 transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                  <Play className="size-3 fill-current" />
                </span>
                Reel, 1:12
              </button>
            </div>
            <p
              className="drape-enter flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase"
              style={at(5)}
            >
              <span className="marquee-live size-1.5 rounded-full bg-primary" />
              Booking from March 2027
            </p>
          </div>
        </section>

        <Band
          onPick={(i) => {
            picks.current += 1;
            setPick({ i, n: picks.current });
          }}
        />

        <WorkList pick={pick} scroller={scroller} />

        <footer className="flex flex-wrap justify-between gap-2 border-t px-5 py-5 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase @3xl:px-10">
          <span>Offcut Studio · Lisbon / Oslo</span>
          <span>hello@offcut.studio</span>
        </footer>
      </div>
    </div>
  );
}
