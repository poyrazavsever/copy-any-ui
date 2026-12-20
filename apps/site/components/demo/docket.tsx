"use client";

import { ChevronLeft, ChevronRight, MapPin, Plus, Repeat, X } from "lucide-react";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Docket: a scheduling product's calendar section. A soft lavender-white week grid with pastel
 * event blocks, each with a thick coloured bar on its left. Events open a detail popover, a drag
 * across free time claims a focus block, the week arrows slide the grid, and a red line marks now.
 */

type Kind = "sync" | "one" | "focus" | "meal" | "client";
type Ev = {
  id: string;
  day: number;
  start: number;
  end: number;
  title: string;
  place: string;
  kind: Kind;
  repeat?: boolean;
  mine?: boolean;
  people?: string[];
};

const START_H = 8;
const END_H = 18;
const HOUR = 52;
const TODAY = 2;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const KIND: Record<Kind, { box: string; bar: string; tag: string }> = {
  sync: {
    box: "bg-[#EEECFC] dark:bg-[#7B6EE0]/20",
    bar: "bg-[#7B6EE0] dark:bg-[#A399F5]",
    tag: "Team",
  },
  one: {
    box: "bg-[#E6F2EA] dark:bg-[#3E9A64]/20",
    bar: "bg-[#3E9A64] dark:bg-[#6CCB93]",
    tag: "1:1",
  },
  focus: {
    box: "bg-[#FCF0DC] dark:bg-[#D9932B]/20",
    bar: "bg-[#D9932B] dark:bg-[#F0B65C]",
    tag: "Focus",
  },
  meal: {
    box: "bg-[#FBE6E3] dark:bg-[#D9534A]/20",
    bar: "bg-[#D9534A] dark:bg-[#F0837B]",
    tag: "Personal",
  },
  client: {
    box: "bg-[#E1F1F3] dark:bg-[#2C93A0]/20",
    bar: "bg-[#2C93A0] dark:bg-[#5CC3CF]",
    tag: "External",
  },
};

const m = (h: number, min = 0) => h * 60 + min;

/** Each day's one-off events; standups are added to every day. */
const BASE: Array<Array<Omit<Ev, "id" | "day">>> = [
  [
    {
      start: m(10, 30),
      end: m(11, 30),
      title: "Roadmap review",
      place: "Harbor room",
      kind: "sync",
      people: ["NK", "AO", "LB", "TS"],
    },
    {
      start: m(12),
      end: m(13),
      title: "Lunch with Priya",
      place: "Corner deli",
      kind: "meal",
      people: ["PR"],
    },
    {
      start: m(15),
      end: m(15, 45),
      title: "Fernhill check-in",
      place: "Video call",
      kind: "client",
      people: ["JW", "MB"],
    },
  ],
  [
    {
      start: m(8, 30),
      end: m(9),
      title: "Coffee chat",
      place: "Kitchen, 3rd floor",
      kind: "one",
      people: ["DE"],
    },
    {
      start: m(11),
      end: m(11, 30),
      title: "1:1 with Mateo",
      place: "Booth 4",
      kind: "one",
      people: ["MV"],
    },
    {
      start: m(12, 15),
      end: m(12, 45),
      title: "Hiring sync",
      place: "Video call",
      kind: "sync",
      people: ["RS", "AO"],
    },
    {
      start: m(14),
      end: m(16),
      title: "Focus time",
      place: "Notifications off",
      kind: "focus",
    },
  ],
  [
    {
      start: m(8),
      end: m(9, 15),
      title: "Focus time",
      place: "Notifications off",
      kind: "focus",
    },
    {
      start: m(10, 30),
      end: m(11, 30),
      title: "Design crit",
      place: "Studio 2",
      kind: "sync",
      people: ["LB", "HC", "NK"],
    },
    {
      start: m(12),
      end: m(13),
      title: "Interviews",
      place: "Staff engineer loop",
      kind: "one",
      people: ["TS"],
    },
    {
      start: m(16),
      end: m(16, 30),
      title: "Release notes",
      place: "Shared doc",
      kind: "sync",
      people: ["AO", "MV"],
    },
  ],
  [
    {
      start: m(10, 30),
      end: m(11, 30),
      title: "Planning",
      place: "Harbor room",
      kind: "sync",
      people: ["NK", "LB", "RS", "DE", "HC"],
    },
    {
      start: m(11, 30),
      end: m(12, 15),
      title: "Customer call",
      place: "Video call",
      kind: "client",
      people: ["QL"],
    },
    { start: m(12, 30), end: m(13, 15), title: "Lunch", place: "Out", kind: "meal" },
    {
      start: m(14),
      end: m(16),
      title: "Focus time",
      place: "Notifications off",
      kind: "focus",
    },
  ],
  [
    {
      start: m(11),
      end: m(12),
      title: "Demo day",
      place: "Big room",
      kind: "sync",
      people: ["AO", "NK", "LB", "MV", "TS", "RS"],
    },
    {
      start: m(13),
      end: m(13, 30),
      title: "1:1 with Ines",
      place: "Walk outside",
      kind: "one",
      people: ["IG"],
    },
    {
      start: m(16),
      end: m(16, 30),
      title: "Week wrap",
      place: "Video call",
      kind: "sync",
      people: ["AO", "NK"],
    },
  ],
];

function eventsFor(week: number): Ev[] {
  const out: Ev[] = [];
  for (let d = 0; d < 5; d++) {
    out.push({
      id: `${week}-${d}-standup`,
      day: d,
      start: m(9, 30),
      end: m(10),
      title: "Standup",
      place: "Video call",
      kind: "sync",
      repeat: true,
      people: ["AO", "NK", "LB", "MV"],
    });
    const src = BASE[(((d + week * 2) % 5) + 5) % 5];
    src.forEach((e, i) => {
      out.push({ ...e, id: `${week}-${d}-${i}`, day: d });
    });
  }
  return out;
}

const clock = (mins: number) => {
  const h = Math.floor(mins / 60);
  const mm = mins % 60;
  return `${h > 12 ? h - 12 : h}:${String(mm).padStart(2, "0")}`;
};
const span = (e: { start: number; end: number }) => `${clock(e.start)} – ${clock(e.end)}`;

/** Week 0 starts Monday 9 March 2026. UTC keeps server and browser in step. */
function dateOf(week: number, day: number) {
  const d = new Date(Date.UTC(2026, 2, 9 + week * 7 + day));
  return { month: MONTHS[d.getUTCMonth()], date: d.getUTCDate() };
}

const CSS = `
.docket-tilt { transform-origin: 50% 0; animation: docket-tilt 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes docket-tilt {
  from { opacity: 0; transform: perspective(900px) rotateX(14deg) scale(0.96); filter: blur(3px); }
}
.docket-pop { animation: docket-pop 420ms cubic-bezier(0.3, 1.3, 0.5, 1) backwards; animation-delay: calc(var(--docket-i, 0) * 28ms + 260ms); }
@keyframes docket-pop { from { opacity: 0; transform: translateY(6px) scale(0.96); } }
.docket-new { animation: docket-new 380ms cubic-bezier(0.3, 1.4, 0.5, 1) backwards; }
@keyframes docket-new { from { opacity: 0; transform: scaleY(0.6); transform-origin: 50% 0; } }
.docket-next { animation: docket-next 420ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.docket-prev { animation: docket-prev 420ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes docket-next { from { opacity: 0; transform: translateX(36px); } }
@keyframes docket-prev { from { opacity: 0; transform: translateX(-36px); } }
.docket-popover { animation: docket-popover 220ms cubic-bezier(0.2, 0.9, 0.3, 1.2) both; }
@keyframes docket-popover { from { opacity: 0; transform: translateY(-4px) scale(0.97); } }
.docket-now { transition: top 900ms linear; }
.docket-now-dot { animation: docket-pulse 2.2s ease-in-out infinite; }
@keyframes docket-pulse { 50% { box-shadow: 0 0 0 5px rgba(217, 83, 74, 0.18); } }
.docket-ev { transition: transform 160ms ease-out, box-shadow 160ms ease-out; }
.docket-ev:hover { transform: translateY(-1px); box-shadow: 0 4px 14px -6px rgba(40, 30, 90, 0.35); }
@media (prefers-reduced-motion: reduce) {
  .docket-tilt, .docket-pop, .docket-new, .docket-next, .docket-prev, .docket-popover, .docket-now-dot { animation: none; }
  .docket-now, .docket-ev { transition: none; }
}
`;

const snap = (mins: number) => Math.round(mins / 15) * 15;
const yToMin = (y: number) =>
  Math.max(m(START_H), Math.min(m(END_H), m(START_H) + snap((y / HOUR) * 60)));
const top = (mins: number) => ((mins - m(START_H)) / 60) * HOUR;

export function DocketShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [week, setWeek] = useState(0);
  const [dir, setDir] = useState<"next" | "prev" | null>(null);
  const [day, setDay] = useState(TODAY);
  const [added, setAdded] = useState<Record<number, Ev[]>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ day: number; a: number; b: number } | null>(null);
  const [now, setNow] = useState(m(10, 12));
  const counter = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => {
      setNow((n) => (n >= m(END_H) - 1 ? m(START_H) : n + 1));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const events = [...eventsFor(week), ...(added[week] ?? [])];
  const active = events.find((e) => e.id === open) ?? null;

  const go = (delta: number) => {
    setOpen(null);
    setDir(delta > 0 ? "next" : "prev");
    setWeek((w) => w + delta);
  };

  const add = (d: number, a: number, b: number) => {
    counter.current += 1;
    const ev: Ev = {
      id: `mine-${counter.current}`,
      day: d,
      start: a,
      end: Math.max(b, a + 15),
      title: "Focus block",
      place: "Added by you",
      kind: "focus",
      mine: true,
    };
    setAdded((s) => ({ ...s, [week]: [...(s[week] ?? []), ev] }));
    setOpen(ev.id);
  };

  /** The "+" button: the first free hour on the chosen day. */
  const addFree = () => {
    const busy = events.filter((e) => e.day === day);
    for (let s = m(START_H); s + 60 <= m(END_H); s += 30) {
      if (!busy.some((e) => e.start < s + 60 && e.end > s)) {
        add(day, s, s + 60);
        const el = scroller.current;
        if (el) el.scrollTo({ top: Math.max(0, top(s) - 40), behavior: "smooth" });
        return;
      }
    }
  };

  const down = (d: number) => (e: PointerEvent<HTMLDivElement>) => {
    if (open) {
      setOpen(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const a = yToMin(e.clientY - rect.top - 8);
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraft({ day: d, a, b: a + 30 });
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!draft || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const b = yToMin(e.clientY - rect.top + 8);
    setDraft({ ...draft, b: Math.max(draft.a + 15, b) });
  };
  const up = () => {
    if (!draft) return;
    const long = draft.b - draft.a > 30;
    add(draft.day, draft.a, long ? draft.b : draft.a + 60);
    setDraft(null);
  };

  const range = `${dateOf(week, 0).month} ${dateOf(week, 0).date} – ${
    dateOf(week, 4).month !== dateOf(week, 0).month ? `${dateOf(week, 4).month} ` : ""
  }${dateOf(week, 4).date}`;

  const hours = Array.from({ length: END_H - START_H }, (_, i) => START_H + i);

  return (
    <div className="relative flex h-[38rem] flex-col overflow-hidden bg-background text-foreground">
      <style href="docket-css" precedence="medium">
        {CSS}
      </style>

      {/* heading */}
      <header className="grid gap-3 px-4 pt-5 pb-3 @xl:px-7 @3xl:flex @3xl:items-end @3xl:justify-between @3xl:gap-8 @3xl:px-10 @3xl:pt-8">
        <div className="max-w-xl">
          <p
            className="drape-enter font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase"
            style={at(0)}
          >
            Docket · Scheduling for teams
          </p>
          <h2
            className="drape-enter mt-1.5 font-heading text-[22px] leading-[1.1] font-semibold tracking-[-0.02em] @xl:text-[28px] @3xl:text-[32px]"
            style={at(1)}
          >
            Meetings fit around the work, not on top of it.
          </h2>
          <p
            className="drape-enter mt-2 hidden max-w-lg text-sm text-muted-foreground @xl:block"
            style={at(2)}
          >
            Docket books standups, 1:1s and interviews into the gaps, then guards two hours of focus
            a day. Drag across any free slot to claim one.
          </p>
        </div>
        <div className="drape-enter flex items-center gap-2" style={at(3)}>
          <div className="flex items-center rounded-[var(--radius-md)] border bg-card">
            <button
              type="button"
              aria-label="Previous week"
              onClick={() => go(-1)}
              className="drape-press grid size-9 place-items-center rounded-l-[var(--radius-md)] text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="min-w-[6.5rem] px-1 text-center @xl:min-w-[7.5rem] font-mono text-[12px] tabular-nums">
              {range}
            </span>
            <button
              type="button"
              aria-label="Next week"
              onClick={() => go(1)}
              className="drape-press grid size-9 place-items-center rounded-r-[var(--radius-md)] text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
          {week !== 0 ? (
            <button
              type="button"
              onClick={() => go(-week)}
              className="drape-press hidden h-9 rounded-[var(--radius-md)] border bg-card px-3 text-[13px] hover:bg-muted @xl:block"
            >
              Today
            </button>
          ) : null}
          <button
            type="button"
            onClick={addFree}
            className="drape-press ml-auto inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] bg-primary px-3.5 text-[13px] font-medium text-primary-foreground hover:opacity-90 @3xl:ml-0"
          >
            <Plus className="size-4" />
            Focus<span className="hidden @xl:inline"> block</span>
          </button>
        </div>
      </header>

      {/* day chips, narrow screens */}
      <div className="flex gap-1.5 px-4 pb-3 @xl:hidden">
        {DAYS.map((d, i) => (
          <button
            key={d}
            type="button"
            onClick={() => {
              setOpen(null);
              setDay(i);
            }}
            aria-pressed={day === i}
            className={cn(
              "drape-press flex flex-1 flex-col items-center rounded-[var(--radius-md)] border py-1.5 transition-colors",
              day === i ? "border-transparent bg-primary text-primary-foreground" : "bg-card",
            )}
          >
            <span className="text-[11px] opacity-80">{d}</span>
            <span className="font-mono text-[14px] tabular-nums">{dateOf(week, i).date}</span>
          </button>
        ))}
      </div>

      {/* calendar */}
      <div className="docket-tilt relative mx-3 mb-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-lg)] border bg-card @xl:mx-7 @xl:mb-6 @3xl:mx-10">
        <div className="hidden grid-cols-[52px_repeat(5,minmax(0,1fr))] border-b @xl:grid">
          <span />
          {DAYS.map((d, i) => {
            const today = week === 0 && i === TODAY;
            return (
              <div
                key={d}
                className="flex items-baseline gap-1.5 border-l px-3 py-2.5 text-[13px] text-muted-foreground"
              >
                <span className={cn(today && "font-medium text-foreground")}>{d}</span>
                <span
                  className={cn(
                    "font-mono tabular-nums",
                    today &&
                      "grid size-6 place-items-center rounded-full bg-primary text-primary-foreground",
                  )}
                >
                  {dateOf(week, i).date}
                </span>
              </div>
            );
          })}
        </div>

        <div ref={scroller} className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
          <div
            key={week}
            className={cn(
              "relative grid grid-cols-[44px_minmax(0,1fr)] @xl:grid-cols-[52px_repeat(5,minmax(0,1fr))]",
              dir === "next" && "docket-next",
              dir === "prev" && "docket-prev",
            )}
            style={{ height: (END_H - START_H) * HOUR + 16 }}
          >
            {/* hour gutter */}
            <div className="relative">
              {hours.map((h) => (
                <span
                  key={h}
                  className="absolute right-2 -translate-y-1/2 font-mono text-[11px] whitespace-nowrap text-muted-foreground"
                  style={{ top: top(m(h)) + 8 }}
                >
                  {h > 12 ? h - 12 : h} {h >= 12 ? "PM" : "AM"}
                </span>
              ))}
            </div>

            {DAYS.map((d, di) => {
              const list = events.filter((e) => e.day === di);
              const isToday = week === 0 && di === TODAY;
              return (
                <div
                  key={d}
                  onPointerDown={down(di)}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={() => setDraft(null)}
                  className={cn(
                    "relative cursor-crosshair touch-pan-y border-l select-none",
                    di !== day && "hidden @xl:block",
                  )}
                >
                  {hours.map((h) => (
                    <span
                      key={h}
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 border-t border-dashed border-border/70"
                      style={{ top: top(m(h)) + 8 }}
                    />
                  ))}

                  {list.map((e, i) => {
                    const k = KIND[e.kind];
                    const h = top(e.end) - top(e.start);
                    const isOpen = open === e.id;
                    return (
                      <button
                        key={e.id}
                        type="button"
                        onPointerDown={(ev) => ev.stopPropagation()}
                        onClick={() => setOpen(isOpen ? null : e.id)}
                        aria-expanded={isOpen}
                        className={cn(
                          "docket-ev absolute inset-x-1 flex overflow-hidden rounded-[var(--radius-sm)] text-left @3xl:inset-x-1.5",
                          k.box,
                          e.mine ? "docket-new" : "docket-pop",
                          isOpen && "z-10 ring-2 ring-primary/50",
                        )}
                        style={
                          {
                            top: top(e.start) + 9,
                            height: h - 2,
                            "--docket-i": i + di * 4,
                          } as CSSProperties
                        }
                      >
                        <span className={cn("my-1 ml-1 w-[3px] shrink-0 rounded-full", k.bar)} />
                        <span className="min-w-0 flex-1 px-2 py-1">
                          <span className="flex items-start justify-between gap-1">
                            <span className="truncate text-[12px] leading-tight font-medium @3xl:text-[13px]">
                              {e.title}
                            </span>
                            {e.repeat ? (
                              <Repeat className="mt-px size-3 shrink-0 text-muted-foreground" />
                            ) : null}
                          </span>
                          {h >= 30 ? (
                            <span className="block truncate font-mono text-[11px] leading-snug text-muted-foreground tabular-nums">
                              {span(e)}
                            </span>
                          ) : null}
                          {h >= 48 ? (
                            <span className="block truncate text-[11px] leading-snug text-muted-foreground">
                              {e.place}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    );
                  })}

                  {draft && draft.day === di ? (
                    <div
                      className="pointer-events-none absolute inset-x-1 z-10 rounded-[var(--radius-sm)] border-2 border-dashed border-[#D9932B] bg-[#FCF0DC]/80 px-2 py-1 font-mono text-[11px] dark:bg-[#D9932B]/20"
                      style={{
                        top: top(draft.a) + 9,
                        height: top(Math.max(draft.b, draft.a + 15)) - top(draft.a) - 2,
                      }}
                    >
                      {span({ start: draft.a, end: draft.b })}
                    </div>
                  ) : null}

                  {isToday ? (
                    <div
                      aria-hidden
                      className="docket-now pointer-events-none absolute inset-x-0 z-[5] h-0 border-t-2 border-[#D9534A]"
                      style={{ top: top(now) + 8 }}
                    >
                      <span className="docket-now-dot absolute -top-[5px] -left-[5px] size-2 rounded-full bg-[#D9534A]" />
                      <span className="absolute -top-[9px] right-1 rounded-sm bg-[#D9534A] px-1 font-mono text-[11px] leading-4 text-white tabular-nums">
                        {clock(now)}
                      </span>
                    </div>
                  ) : null}

                  {active && active.day === di ? (
                    <Popover
                      ev={active}
                      side={di >= 3 ? "left" : "right"}
                      onClose={() => setOpen(null)}
                      onRemove={() => {
                        setAdded((s) => ({
                          ...s,
                          [week]: (s[week] ?? []).filter((x) => x.id !== active.id),
                        }));
                        setOpen(null);
                      }}
                      dayLabel={`${DAYS[di]}, ${dateOf(week, di).month} ${dateOf(week, di).date}`}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function Popover({
  ev,
  side,
  dayLabel,
  onClose,
  onRemove,
}: {
  ev: Ev;
  side: "left" | "right";
  dayLabel: string;
  onClose: () => void;
  onRemove: () => void;
}) {
  const k = KIND[ev.kind];
  const t = top(ev.start) + 8;
  const b = top(ev.end) + 8;
  return (
    <div
      role="dialog"
      aria-label={ev.title}
      onPointerDown={(e) => e.stopPropagation()}
      className={cn(
        "docket-popover absolute inset-x-1 z-20 rounded-[var(--radius-md)] border bg-popover p-3.5 text-popover-foreground shadow-[0_12px_32px_-12px_rgba(30,20,70,0.35)] @xl:inset-x-auto @xl:w-60",
        side === "right" ? "@xl:left-[calc(100%+6px)]" : "@xl:right-[calc(100%+6px)]",
        "top-[var(--docket-b)] @xl:top-[var(--docket-t)]",
      )}
      style={{ "--docket-t": `${t}px`, "--docket-b": `${b + 6}px` } as CSSProperties}
    >
      <div className="flex items-start gap-2.5">
        <span className={cn("mt-1 h-8 w-[3px] shrink-0 rounded-full", k.bar)} />
        <div className="min-w-0 flex-1">
          <p className="font-heading text-[15px] leading-tight font-semibold">{ev.title}</p>
          <p className="mt-1 font-mono text-[12px] text-muted-foreground tabular-nums">
            {dayLabel} · {span(ev)}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-mt-1 -mr-1 grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[13px]">
        <MapPin className="size-3.5 text-muted-foreground" />
        {ev.place}
        <span className="ml-auto rounded-full border px-2 text-[11px] text-muted-foreground">
          {ev.repeat ? "Weekly" : k.tag}
        </span>
      </p>
      {ev.people?.length ? (
        <div className="mt-3 flex items-center">
          {ev.people.slice(0, 5).map((p, i) => (
            <span
              key={p}
              className="-ml-1.5 grid size-7 place-items-center rounded-full border-2 border-popover bg-muted text-[11px] font-medium first:ml-0"
              style={{ zIndex: 10 - i }}
            >
              {p}
            </span>
          ))}
          <span className="ml-2 text-[12px] text-muted-foreground">
            {ev.people.length + 1} going
          </span>
        </div>
      ) : null}
      <div className="mt-3.5 flex gap-2">
        {ev.mine ? (
          <button
            type="button"
            onClick={onRemove}
            className="drape-press h-8 rounded-[var(--radius-sm)] border px-3 text-[13px] hover:bg-muted"
          >
            Remove block
          </button>
        ) : (
          <ActionButton
            size="sm"
            done="Going"
            toast={`You're in for ${ev.title} at ${clock(ev.start)}`}
          >
            RSVP yes
          </ActionButton>
        )}
        {ev.mine ? (
          <ActionButton size="sm" done="Guarded" toast="Focus block locked, Slack set to away">
            Lock it
          </ActionButton>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="drape-press h-8 rounded-[var(--radius-sm)] border px-3 text-[13px] hover:bg-muted"
          >
            Maybe
          </button>
        )}
      </div>
    </div>
  );
}
