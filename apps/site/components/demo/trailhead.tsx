"use client";

import { CalendarDays, ChevronLeft, Map as MapIcon, Share2, UserPlus, X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useContext,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Trailhead: a product roadmap gantt. A dark window on an apricot backdrop, a people column, a
 * day ruler with a red today line, and thick violet / magenta / yellow bars you can drag, resize
 * and inspect.
 */

const CSS = `
.trailhead-bar {
  transition: left 220ms cubic-bezier(0.25, 1, 0.5, 1), width 220ms cubic-bezier(0.25, 1, 0.5, 1), opacity 220ms ease, filter 140ms ease;
}
.trailhead-bar:hover { filter: brightness(1.08); }
.trailhead-drag { transition: opacity 220ms ease; cursor: grabbing; filter: brightness(1.12); z-index: 6; }
.trailhead-grow { animation: trailhead-grow 420ms cubic-bezier(0.25, 1, 0.5, 1) both; animation-delay: calc(180ms + var(--drape-index, 0) * 45ms); transform-origin: left center; }
@keyframes trailhead-grow { from { transform: scaleX(0.04); opacity: 0; } 30% { opacity: 1; } }
.trailhead-lane, .trailhead-person { transition: opacity 220ms cubic-bezier(0.25, 1, 0.5, 1), background-color 220ms ease; }
.trailhead-tip { animation: trailhead-tip 220ms cubic-bezier(0.25, 1, 0.5, 1) both; }
@keyframes trailhead-tip { from { opacity: 0; transform: translateY(var(--th-from, 4px)); } }
.trailhead-pulse { animation: trailhead-pulse 1800ms ease-in-out infinite; }
@keyframes trailhead-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.35; transform: scale(0.7); } }
.trailhead-thumb { transition: transform 220ms cubic-bezier(0.25, 1, 0.5, 1); }
.trailhead-swap { animation: trailhead-tip 220ms cubic-bezier(0.25, 1, 0.5, 1) both; }
.trailhead-grip { opacity: 0; transition: opacity 140ms ease; }
.trailhead-bar:hover .trailhead-grip, .trailhead-bar:focus-visible .trailhead-grip, .trailhead-drag .trailhead-grip { opacity: 1; }
@media (prefers-reduced-motion: reduce) {
  .trailhead-grow, .trailhead-tip, .trailhead-pulse, .trailhead-swap { animation: none; }
  .trailhead-bar, .trailhead-lane, .trailhead-person, .trailhead-thumb, .trailhead-grip { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

const DAYS = 42; // Mon 1 March to Sun 11 April 2027
const TODAY = 16; // Wed 17 March
const ROW = 40;

type Tone = "violet" | "magenta" | "yellow" | "grey";

const TONE: Record<Tone, { bar: string; dot: string; stream: string }> = {
  violet: { bar: "bg-[#7A4DFF] text-white", dot: "bg-[#7A4DFF]", stream: "Product" },
  magenta: { bar: "bg-[#EE2A7B] text-white", dot: "bg-[#EE2A7B]", stream: "Platform" },
  yellow: { bar: "bg-[#FFC51A] text-[#1C1C21]", dot: "bg-[#FFC51A]", stream: "Launch" },
  grey: {
    bar: "bg-[#E4E4EA] text-[#4E4E58] dark:bg-[#3A3A42] dark:text-[#C9C9D1]",
    dot: "bg-[#9A9AA5]",
    stream: "Draft",
  },
};

const PEOPLE = [
  { name: "Maren Holt", role: "Product lead", color: "#F28C6B" },
  { name: "Tobi Arrow", role: "Product design", color: "#6FC3A8" },
  { name: "Ines Varga", role: "Frontend", color: "#9C8CF0" },
  { name: "Kofi Mensah", role: "Backend", color: "#E7B84A" },
  { name: "Ruth Oyelaran", role: "Data", color: "#EF7FA8" },
  { name: "Sami Laine", role: "Mobile", color: "#6AA8F0" },
  { name: "Lena Brandt", role: "Quality", color: "#B4D36A" },
  { name: "Arno Pike", role: "Marketing", color: "#D59A6E" },
];

type Bar = {
  id: string;
  person: number;
  title: string;
  project: string;
  start: number;
  len: number;
  tone: Tone;
  status?: "done" | "risk";
};

const BARS: Bar[] = [
  {
    id: "b1",
    person: 0,
    title: "Spring planning",
    project: "Q2 bets",
    start: 0,
    len: 9,
    tone: "violet",
    status: "done",
  },
  {
    id: "b2",
    person: 0,
    title: "Pricing brief",
    project: "Plans 2027",
    start: 24,
    len: 6,
    tone: "grey",
  },
  {
    id: "b3",
    person: 1,
    title: "Onboarding flow v2",
    project: "Activation",
    start: 4,
    len: 13,
    tone: "violet",
  },
  {
    id: "b4",
    person: 1,
    title: "Empty states",
    project: "Activation",
    start: 20,
    len: 6,
    tone: "grey",
  },
  {
    id: "b5",
    person: 2,
    title: "Checkout rewrite",
    project: "Plans 2027",
    start: 9,
    len: 16,
    tone: "violet",
  },
  {
    id: "b6",
    person: 3,
    title: "Billing API",
    project: "Plans 2027",
    start: 1,
    len: 11,
    tone: "magenta",
    status: "done",
  },
  {
    id: "b7",
    person: 3,
    title: "Webhook retries",
    project: "Reliability",
    start: 14,
    len: 10,
    tone: "magenta",
    status: "risk",
  },
  {
    id: "b8",
    person: 4,
    title: "Usage dashboards",
    project: "Insights",
    start: 7,
    len: 15,
    tone: "magenta",
  },
  {
    id: "b9",
    person: 4,
    title: "Cohort export",
    project: "Insights",
    start: 25,
    len: 7,
    tone: "grey",
  },
  {
    id: "b10",
    person: 5,
    title: "iOS widgets",
    project: "Mobile 4.2",
    start: 18,
    len: 13,
    tone: "magenta",
  },
  {
    id: "b11",
    person: 6,
    title: "Regression sweep",
    project: "Release 4.2",
    start: 13,
    len: 9,
    tone: "yellow",
  },
  {
    id: "b12",
    person: 6,
    title: "Go / no-go",
    project: "Release 4.2",
    start: 27,
    len: 3,
    tone: "yellow",
  },
  {
    id: "b13",
    person: 7,
    title: "Launch campaign",
    project: "Release 4.2",
    start: 19,
    len: 15,
    tone: "yellow",
  },
];

const fmt = (i: number) => (i < 31 ? `Mar ${i + 1}` : `Apr ${i - 30}`);
const dayNum = (i: number) => (i < 31 ? i + 1 : i - 30);
const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .join("");

function Avatar({ person, size = 26 }: { person: number; size?: number }) {
  const p = PEOPLE[person];
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full text-[10px] font-bold text-[#1C1C21]"
      style={{ width: size, height: size, backgroundColor: p.color }}
    >
      {initials(p.name)}
    </span>
  );
}

/* ------------------------------------------------------------------ shell */

export function TrailheadShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [bars, setBars] = useState(BARS);
  const [zoom, setZoom] = useState<"week" | "month">("week");
  const [focus, setFocus] = useState<number | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const grab = useRef<{
    id: string;
    x: number;
    start: number;
    len: number;
    mode: "move" | "size";
  } | null>(null);

  const dayW = zoom === "week" ? 34 : 16;
  const W = DAYS * dayW;

  const update = (id: string, fn: (b: Bar) => Partial<Bar>) =>
    setBars((list) => list.map((b) => (b.id === id ? { ...b, ...fn(b) } : b)));

  const onDown = (e: PointerEvent<HTMLElement>, b: Bar, mode: "move" | "size") => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { id: b.id, x: e.clientX, start: b.start, len: b.len, mode };
    setDrag(b.id);
    setTip(b.id);
  };
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const g = grab.current;
    if (!g) return;
    const d = Math.round((e.clientX - g.x) / dayW);
    if (g.mode === "move") {
      const start = Math.max(0, Math.min(DAYS - g.len, g.start + d));
      update(g.id, () => ({ start }));
    } else {
      update(g.id, (b) => ({ len: Math.max(1, Math.min(DAYS - b.start, g.len + d)) }));
    }
  };
  const onUp = () => {
    grab.current = null;
    setDrag(null);
  };

  const onKey = (e: KeyboardEvent<HTMLElement>, b: Bar) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    if (e.shiftKey)
      update(b.id, () => ({ len: Math.max(1, Math.min(DAYS - b.start, b.len + dir)) }));
    else update(b.id, () => ({ start: Math.max(0, Math.min(DAYS - b.len, b.start + dir)) }));
  };

  const toToday = () => {
    const el = scroller.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      left: Math.max(0, TODAY * dayW - el.clientWidth / 3),
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const tipBar = bars.find((b) => b.id === tip);

  return (
    <div className="relative h-[38rem] overflow-hidden bg-[#FFC266] text-foreground dark:bg-[#E9A94E]">
      <style href="trailhead-css" precedence="medium">
        {CSS}
      </style>
      <div className="flex h-full p-3 @xl:p-6 @3xl:p-8">
        <section
          aria-label="Roadmap"
          className="drape-enter flex min-w-0 flex-1 flex-col overflow-hidden rounded-[14px] bg-background shadow-[0_1px_0_rgba(0,0,0,0.04)]"
        >
          {/* header */}
          <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b px-4 py-3.5 @2xl:px-5">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                aria-label="Back to projects"
                onClick={() => notify("Projects list")}
                className="drape-press grid size-7 shrink-0 place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
              >
                <ChevronLeft className="size-4" />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground">Product roadmap</p>
                <h2 className="flex items-center gap-2 font-heading text-[17px] leading-tight font-bold tracking-[-0.01em] @xl:text-[20px]">
                  <MapIcon
                    className="size-4 shrink-0 text-[#7A4DFF] dark:text-[#9B7BFF]"
                    strokeWidth={2.5}
                  />
                  <span className="truncate">Roadmap · Spring 2027</span>
                </h2>
              </div>
            </div>

            <div className="flex w-full items-center justify-end gap-2 @2xl:w-auto">
              <div className="mr-auto hidden items-center @lg:flex @2xl:mr-2">
                <div className="flex -space-x-1.5">
                  {[0, 2, 4, 6].map((p) => (
                    <span key={p} className="rounded-full ring-2 ring-background">
                      <Avatar person={p} size={24} />
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => notify("Invite link copied")}
                  className="drape-press ml-2 hidden items-center gap-1 rounded-[6px] px-1.5 py-1 text-[12px] font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary @4xl:inline-flex"
                >
                  <UserPlus className="size-3.5" />
                  Add member
                </button>
              </div>

              <div
                role="radiogroup"
                aria-label="Zoom"
                className="relative grid h-[30px] grid-cols-2 rounded-[6px] bg-muted p-[3px] text-[11px] font-bold"
              >
                <span
                  aria-hidden
                  className="trailhead-thumb absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-[4px] bg-background shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
                  style={{ transform: zoom === "month" ? "translateX(100%)" : undefined }}
                />
                {(["week", "month"] as const).map((z) => (
                  // biome-ignore lint/a11y/useSemanticElements: segmented control styled as radio buttons
                  <button
                    key={z}
                    type="button"
                    role="radio"
                    aria-checked={zoom === z}
                    onClick={() => setZoom(z)}
                    className={cn(
                      "relative z-[1] rounded-[4px] px-3 capitalize transition-colors focus-visible:outline-2 focus-visible:outline-primary",
                      zoom === z
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {z}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={toToday}
                className="drape-press inline-flex h-[30px] items-center gap-1.5 rounded-[6px] border bg-muted px-3 text-[11px] font-bold transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-primary"
              >
                <CalendarDays className="size-3.5" />
                Date
              </button>
              <button
                type="button"
                onClick={() => notify("Share link copied · view only")}
                className="drape-press inline-flex h-[30px] items-center gap-1.5 rounded-[6px] bg-primary px-3 text-[11px] font-bold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Share2 className="size-3.5" />
                Share
              </button>
            </div>
          </header>

          {/* filter line */}
          <div className="flex h-8 items-center gap-2 border-b px-4 text-[11px] text-muted-foreground @2xl:px-5">
            {focus === null ? (
              <span key="all" className="trailhead-swap min-w-0 truncate">
                {bars.length} items · 3 workstreams · drag a bar to move it, its edge to resize
              </span>
            ) : (
              <span key={focus} className="trailhead-swap inline-flex items-center gap-2">
                Showing work by <b className="text-foreground">{PEOPLE[focus].name}</b>
                <button
                  type="button"
                  onClick={() => setFocus(null)}
                  aria-label="Clear filter"
                  className="grid size-5 place-items-center rounded-full bg-muted text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <X className="size-3" />
                </button>
              </span>
            )}
            <span className="ml-auto hidden items-center gap-3 @3xl:flex">
              {(["violet", "magenta", "yellow", "grey"] as const).map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <span className={cn("size-2 rounded-full", TONE[t].dot)} />
                  {TONE[t].stream}
                </span>
              ))}
            </span>
          </div>

          {/* timeline */}
          <div
            ref={scroller}
            className="relative min-h-0 flex-1 overflow-auto"
            style={{ scrollbarWidth: "thin" }}
          >
            <div className="flex" style={{ width: "max-content", minWidth: "100%" }}>
              {/* people column */}
              <div className="sticky left-0 z-20 w-[52px] shrink-0 border-r bg-background @2xl:w-[188px]">
                <div className="sticky top-0 z-10 flex h-11 items-end border-b bg-background px-3 pb-1.5 text-[10px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
                  <span className="hidden @2xl:inline">Team · 8</span>
                </div>
                <ul>
                  {PEOPLE.map((p, i) => (
                    <li
                      key={p.name}
                      className="drape-enter"
                      style={{ ...at(i + 1), height: ROW } as CSSProperties}
                    >
                      <button
                        type="button"
                        aria-pressed={focus === i}
                        aria-label={`Show only ${p.name}, ${p.role}`}
                        onClick={() => setFocus((f) => (f === i ? null : i))}
                        className={cn(
                          "trailhead-person flex h-full w-full items-center gap-2.5 px-3 text-left outline-none focus-visible:bg-muted",
                          focus === i ? "bg-muted" : "hover:bg-muted/60",
                          focus !== null && focus !== i && "opacity-45",
                        )}
                      >
                        <span
                          className={cn(
                            "rounded-full transition-shadow",
                            focus === i && "ring-2 ring-primary ring-offset-2 ring-offset-muted",
                          )}
                        >
                          <Avatar person={i} />
                        </span>
                        <span className="hidden min-w-0 @2xl:block">
                          <span className="block truncate text-[12px] leading-tight font-bold">
                            {p.name}
                          </span>
                          <span className="block truncate text-[11px] leading-tight text-muted-foreground">
                            {p.role}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => notify("Invite link copied")}
                  aria-label="Add member"
                  className="flex h-10 w-full items-center gap-2.5 px-3 text-[12px] font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:bg-muted focus-visible:outline-none"
                >
                  <span className="grid size-[26px] shrink-0 place-items-center rounded-full border border-dashed border-muted-foreground/60">
                    <UserPlus className="size-3" />
                  </span>
                  <span className="hidden @2xl:inline">Add member</span>
                </button>
              </div>

              {/* lanes */}
              <div className="relative shrink-0" style={{ width: W }}>
                {/* ruler */}
                <div className="sticky top-0 z-10 h-11 border-b bg-background">
                  <span className="absolute top-1.5 left-2 text-[10px] font-bold text-muted-foreground">
                    March
                  </span>
                  <span
                    className="absolute top-1.5 text-[10px] font-bold text-muted-foreground transition-[left] duration-200"
                    style={{ left: 31 * dayW + 6 }}
                  >
                    April
                  </span>
                  {Array.from({ length: DAYS }, (_, i) => {
                    const show = zoom === "week" || i % 7 === 0 || i === TODAY;
                    return (
                      <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: fixed day slots
                        key={i}
                        className="absolute bottom-0 flex flex-col items-center transition-[left] duration-200"
                        style={{ left: i * dayW, width: dayW }}
                      >
                        {show ? (
                          <span
                            className={cn(
                              "mb-1 font-mono text-[9.5px] tabular-nums",
                              i === TODAY ? "text-transparent" : "text-muted-foreground",
                            )}
                          >
                            {dayNum(i)}
                          </span>
                        ) : null}
                        <span className={cn("w-px bg-border", i % 7 === 0 ? "h-2" : "h-1")} />
                      </span>
                    );
                  })}
                  <span
                    className="absolute bottom-1 z-[1] inline-flex -translate-x-1/2 items-center gap-1 rounded-[6px] bg-[#FF4D4D] px-1.5 py-[2px] text-[9.5px] font-bold text-white transition-[left] duration-200"
                    style={{ left: TODAY * dayW + dayW / 2 }}
                  >
                    <span className="trailhead-pulse size-1.5 rounded-full bg-white" />
                    {dayNum(TODAY)} Mar
                  </span>
                </div>

                {/* rows */}
                <div
                  className="relative"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, var(--border) 1px, transparent 1px)",
                    backgroundSize: `${dayW * 7}px 100%`,
                  }}
                >
                  {PEOPLE.map((p, row) => (
                    <div
                      key={p.name}
                      className={cn(
                        "trailhead-lane relative border-b border-border/60",
                        focus !== null && focus !== row && "opacity-30",
                      )}
                      style={{ height: ROW }}
                    >
                      {bars
                        .filter((b) => b.person === row)
                        .map((b) => {
                          const wide = b.len * dayW >= 96;
                          return (
                            <div
                              key={b.id}
                              className={cn(
                                "trailhead-bar absolute top-[6px] h-7",
                                drag === b.id && "trailhead-drag",
                              )}
                              style={{ left: b.start * dayW + 1, width: b.len * dayW - 2 }}
                            >
                              <button
                                type="button"
                                aria-label={`${b.title}, ${PEOPLE[b.person].name}, ${fmt(b.start)} to ${fmt(b.start + b.len - 1)}. Arrow keys move, shift and arrows resize.`}
                                onPointerDown={(e) => onDown(e, b, "move")}
                                onPointerMove={onMove}
                                onPointerUp={onUp}
                                onPointerCancel={onUp}
                                onPointerEnter={() => setTip(b.id)}
                                onPointerLeave={() => {
                                  if (!grab.current) setTip((t) => (t === b.id ? null : t));
                                }}
                                onFocus={() => setTip(b.id)}
                                onBlur={() => setTip((t) => (t === b.id ? null : t))}
                                onKeyDown={(e) => onKey(e, b)}
                                className={cn(
                                  "trailhead-grow flex h-full w-full touch-none items-center gap-2 overflow-hidden rounded-[6px] pr-3 pl-2.5 outline-none select-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                                  drag === b.id ? "cursor-grabbing" : "cursor-grab",
                                  TONE[b.tone].bar,
                                )}
                                style={at(row)}
                              >
                                <span className="min-w-0 truncate text-[11px] leading-none font-bold">
                                  {b.title}
                                </span>
                                {wide ? (
                                  <span className="shrink-0 font-mono text-[9.5px] leading-none tabular-nums opacity-75">
                                    {fmt(b.start)} – {fmt(b.start + b.len - 1)}
                                  </span>
                                ) : null}
                                {b.status && wide ? (
                                  <span
                                    className={cn(
                                      "ml-auto size-2 shrink-0 rounded-full ring-2",
                                      b.status === "done"
                                        ? "bg-[#5BE0A0] ring-white/40"
                                        : "bg-[#FFC51A] ring-white/40",
                                    )}
                                    title={b.status === "done" ? "On track" : "At risk"}
                                  />
                                ) : null}
                              </button>
                              <span
                                aria-hidden
                                onPointerDown={(e) => onDown(e, b, "size")}
                                onPointerMove={onMove}
                                onPointerUp={onUp}
                                onPointerCancel={onUp}
                                className="trailhead-grip absolute inset-y-0 right-0 flex w-3 cursor-ew-resize touch-none items-center justify-center"
                              >
                                <span className="h-3 w-[3px] rounded-full bg-current opacity-60 mix-blend-normal" />
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  ))}
                  <div style={{ height: 40 }} />

                  {/* today line */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-0 bottom-0 z-[4] w-px bg-[#FF4D4D] transition-[left] duration-200"
                    style={{ left: TODAY * dayW + dayW / 2 }}
                  />

                  {/* tooltip */}
                  {tipBar ? (
                    <div
                      key={`${tipBar.id}-${tipBar.person >= 5 ? "up" : "down"}`}
                      role="tooltip"
                      className="trailhead-tip pointer-events-none absolute z-[8] w-[230px] rounded-[10px] border bg-card p-3.5 text-card-foreground shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
                      style={
                        {
                          left: Math.max(4, Math.min(W - 234, tipBar.start * dayW)),
                          top: tipBar.person >= 5 ? undefined : (tipBar.person + 1) * ROW + 2,
                          bottom:
                            tipBar.person >= 5
                              ? (PEOPLE.length - tipBar.person) * ROW + 42
                              : undefined,
                          "--th-from": tipBar.person >= 5 ? "-4px" : "4px",
                        } as CSSProperties
                      }
                    >
                      <div className="flex items-center gap-2">
                        <Avatar person={tipBar.person} size={22} />
                        <div className="min-w-0">
                          <p className="truncate text-[11.5px] leading-tight font-bold">
                            {PEOPLE[tipBar.person].name}
                          </p>
                          <p className="truncate text-[10.5px] leading-tight text-muted-foreground">
                            {PEOPLE[tipBar.person].role}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2.5 text-[13px] leading-tight font-bold">{tipBar.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{tipBar.project}</p>
                      <div className="mt-2.5 flex items-center gap-2 text-[11px]">
                        <CalendarDays className="size-3.5 text-muted-foreground" />
                        <span className="font-mono tabular-nums">
                          {fmt(tipBar.start)} – {fmt(tipBar.start + tipBar.len - 1)}
                        </span>
                        <span className="text-muted-foreground">· {tipBar.len}d</span>
                        <span
                          className={cn("ml-auto size-2.5 rounded-full", TONE[tipBar.tone].dot)}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
