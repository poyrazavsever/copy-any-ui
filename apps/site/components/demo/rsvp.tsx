"use client";

import { ChevronDown, Clock, MapPin, Users } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * RSVP: the events section of a design community's site. A white panel floats on a backdrop
 * that looks like a photo taken from a moving train. Rows start with a small calendar tile;
 * hover one for a soft wash and a one-line preview, open it for time, place and seats left.
 */

const CSS = `
.rsvp-streaks {
  position: absolute; inset: -12%;
  background:
    linear-gradient(172deg, transparent 0 46%, rgba(40, 62, 30, 0.75) 52%, transparent 60%),
    linear-gradient(176deg, transparent 0 58%, rgba(214, 196, 150, 0.85) 63%, transparent 70%),
    linear-gradient(168deg, transparent 0 22%, rgba(236, 242, 246, 0.8) 28%, transparent 36%),
    linear-gradient(174deg, transparent 0 66%, rgba(90, 118, 52, 0.9) 74%, rgba(36, 52, 28, 0.95) 86%, rgba(150, 160, 98, 0.9) 100%),
    linear-gradient(100deg, rgba(120, 140, 70, 0) 55%, rgba(170, 176, 92, 0.75) 70%, rgba(60, 86, 40, 0.85) 82%, rgba(214, 206, 150, 0.6) 100%),
    linear-gradient(180deg, #8FB0CB 0%, #B5CCDC 30%, #7F9A63 55%, #4C6533 75%, #C9BC8C 100%);
  filter: blur(16px) saturate(1.05);
  animation: rsvp-drift 18s ease-in-out infinite alternate;
}
.dark .rsvp-streaks { filter: blur(16px) brightness(0.42) saturate(0.85); }
@keyframes rsvp-drift { from { transform: translateX(-3%) scaleX(1.04); } to { transform: translateX(3%) scaleX(1.08); } }
.rsvp-lines {
  background: repeating-linear-gradient(174deg, rgba(255, 255, 255, 0.12) 0 2px, transparent 2px 13px, rgba(20, 30, 20, 0.08) 13px 15px, transparent 15px 31px);
  filter: blur(2.5px);
}
.dark .rsvp-lines { opacity: 0.4; }
.rsvp-rise { animation: rsvp-rise 800ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes rsvp-rise { from { opacity: 0; transform: translateY(24px); } }
.rsvp-row { animation: rsvp-row 560ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: calc(var(--drape-index, 0) * 70ms + 200ms); }
@keyframes rsvp-row { from { opacity: 0; transform: translate(-10px, 8px); } }
.rsvp-fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 360ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 260ms ease; }
.rsvp-fold[data-open="true"] { grid-template-rows: 1fr; opacity: 1; }
.rsvp-fold > * { min-height: 0; overflow: hidden; }
.rsvp-peek { opacity: 0; transform: translateX(6px); transition: opacity 200ms ease, transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.rsvp-head:hover .rsvp-peek, .rsvp-head:focus-visible .rsvp-peek { opacity: 1; transform: none; }
.rsvp-head[aria-expanded="true"] .rsvp-peek { opacity: 0; }
.rsvp-bar { transform-origin: left; animation: rsvp-bar 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes rsvp-bar { from { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) {
  .rsvp-streaks, .rsvp-rise, .rsvp-row, .rsvp-bar { animation: none; }
  .rsvp-fold, .rsvp-peek { transition: none; }
}
`;

type EventItem = {
  id: string;
  month: string;
  day: number;
  weekday: string;
  title: string;
  time: string;
  place: string;
  seats: number;
  taken: number;
  past?: boolean;
};

const EVENTS: EventItem[] = [
  {
    id: "winter",
    month: "Jan",
    day: 14,
    weekday: "Thu",
    title: "Fieldnotes Winter Meetup 2027",
    time: "18:30 – 21:30",
    place: "Hallway Studio, Rotterdam",
    seats: 120,
    taken: 78,
  },
  {
    id: "tokens",
    month: "Feb",
    day: 3,
    weekday: "Wed",
    title: "Tokens that survive a rebrand",
    time: "19:00 – 20:15 CET",
    place: "Online, recorded",
    seats: 400,
    taken: 151,
  },
  {
    id: "data",
    month: "Feb",
    day: 25,
    weekday: "Thu",
    title: "Prototyping with real data",
    time: "10:00 – 16:00",
    place: "Casa Ofício, Lisbon",
    seats: 24,
    taken: 21,
  },
  {
    id: "reviews",
    month: "Mar",
    day: 11,
    weekday: "Thu",
    title: "Design reviews that don't drag",
    time: "18:00 – 19:30",
    place: "Kantine 9, Berlin",
    seats: 60,
    taken: 60,
  },
  {
    id: "halden",
    month: "Nov",
    day: 19,
    weekday: "Thu",
    title: "Type systems at Halden Bank",
    time: "Recorded · 48 min",
    place: "Hallway Studio, Rotterdam",
    seats: 110,
    taken: 110,
    past: true,
  },
  {
    id: "a11y",
    month: "Oct",
    day: 8,
    weekday: "Thu",
    title: "Accessibility audits, one year in",
    time: "Recorded · 52 min",
    place: "Online",
    seats: 400,
    taken: 312,
    past: true,
  },
  {
    id: "icons",
    month: "Sep",
    day: 22,
    weekday: "Tue",
    title: "Icons at scale",
    time: "Recorded · 41 min",
    place: "Kantine 9, Berlin",
    seats: 60,
    taken: 60,
    past: true,
  },
  {
    id: "summer",
    month: "Jun",
    day: 11,
    weekday: "Thu",
    title: "Fieldnotes Summer Meetup 2026",
    time: "Photos & slides",
    place: "Pier 4, Amsterdam",
    seats: 150,
    taken: 150,
    past: true,
  },
];

const PILL =
  "inline-flex h-6 shrink-0 items-center rounded-[var(--radius-sm)] px-2 text-[12px] font-medium";

function Tile({ month, day }: { month: string; day: number }) {
  return (
    <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-[10px] border bg-background leading-none shadow-[0_1px_2px_rgba(20,20,30,0.06)]">
      <span className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
        {month}
      </span>
      <span className="mt-0.5 text-[16px] font-medium tabular-nums">{day}</span>
    </span>
  );
}

function Row({
  e,
  open,
  onToggle,
  index,
}: {
  e: EventItem;
  open: boolean;
  onToggle: () => void;
  index: number;
}) {
  const left = e.seats - e.taken;
  const full = left === 0;
  return (
    <li
      className={cn(
        "rsvp-row rounded-[var(--radius-md)] transition-colors duration-200",
        open
          ? "bg-[#F3F3F5] dark:bg-white/[0.06]"
          : "hover:bg-[#F5F5F6] dark:hover:bg-white/[0.04]",
      )}
      style={at(index)}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="rsvp-head flex w-full items-center gap-3 rounded-[var(--radius-md)] px-2 py-2.5 text-left @xl:gap-4 @xl:px-3"
      >
        <Tile month={e.month} day={e.day} />
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1 @2xl:flex-row @2xl:items-center @2xl:gap-3">
          <span className="text-[15px] leading-snug font-medium @xl:text-[17px]">{e.title}</span>
          {e.past ? (
            <span
              className={cn(
                PILL,
                "bg-[#EDEDEF] text-[#55555D] dark:bg-white/10 dark:text-[#B9B9C2]",
              )}
            >
              Recording
            </span>
          ) : (
            <span
              className={cn(
                PILL,
                "bg-[#E9EFFC] text-[#2F5FD6] dark:bg-[#2F5FD6]/20 dark:text-[#A9BFFF]",
              )}
            >
              {full ? "Waitlist" : "Upcoming"}
            </span>
          )}
        </span>
        <span className="rsvp-peek hidden shrink-0 font-mono text-[11px] tracking-[0.04em] text-muted-foreground uppercase @3xl:inline">
          {e.weekday} · {e.place.split(",").pop()?.trim()}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-300",
            open && "rotate-180",
          )}
        />
      </button>
      <div className="rsvp-fold" data-open={open}>
        <div>
          <div className="grid gap-3 px-2 pt-1 pb-4 @xl:pl-[4.75rem] @xl:pr-4 @2xl:grid-cols-[1fr_1fr_1.2fr_auto] @2xl:items-end">
            <p className="flex items-start gap-2 text-[13px]">
              <Clock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <span>
                <span className="block font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
                  {e.weekday} {e.month} {e.day}
                </span>
                {e.time}
              </span>
            </p>
            <p className="flex items-start gap-2 text-[13px]">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <span>
                <span className="block font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
                  Where
                </span>
                {e.place}
              </span>
            </p>
            <div className="flex items-start gap-2 text-[13px]">
              <Users className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <span className="block font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
                  {e.past ? "Attended" : "Seats"}
                </span>
                {e.past
                  ? `${e.taken} people`
                  : full
                    ? "Full, waitlist open"
                    : `${left} of ${e.seats} left`}
                <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-[#EDEDEF] dark:bg-white/10">
                  {open ? (
                    <span
                      className="rsvp-bar block h-full rounded-full bg-[#2F5FD6] dark:bg-[#7E9DF5]"
                      style={{ width: `${Math.round((e.taken / e.seats) * 100)}%` }}
                    />
                  ) : null}
                </span>
              </div>
            </div>
            {e.past ? (
              <ActionButton
                size="sm"
                variant="outline"
                done="Opened"
                toast={`Opening "${e.title}" in the archive`}
                className="h-9 justify-self-start rounded-[var(--radius-md)] px-4 text-[13px]"
              >
                Watch recording
              </ActionButton>
            ) : (
              <ActionButton
                size="sm"
                done={full ? "On the waitlist" : "You're going"}
                toast={
                  full
                    ? `Waitlisted for ${e.title}. We'll email if a seat opens.`
                    : `RSVP saved for ${e.month} ${e.day}. Calendar invite sent.`
                }
                className="h-9 justify-self-start rounded-[var(--radius-md)] px-4 text-[13px]"
              >
                {full ? "Join waitlist" : "RSVP"}
              </ActionButton>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

export function RsvpShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [filter, setFilter] = useState<"upcoming" | "past">("upcoming");
  const [open, setOpen] = useState<string | null>("winter");
  const list = EVENTS.filter((e) => (filter === "past" ? e.past : !e.past));
  const counts = {
    upcoming: EVENTS.filter((e) => !e.past).length,
    past: EVENTS.filter((e) => e.past).length,
  };

  return (
    <div className="relative isolate h-[38rem] overflow-hidden bg-[#9AB3C6] text-foreground dark:bg-[#1B211C]">
      <style href="rsvp-css" precedence="medium">
        {CSS}
      </style>

      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="rsvp-streaks" />
        <div className="rsvp-lines absolute inset-0" />
      </div>

      <div className="rsvp-rise absolute inset-x-3 top-4 -bottom-8 rounded-[34px] border border-white/50 bg-white/30 p-1.5 backdrop-blur-md @xl:inset-x-6 @xl:top-8 @3xl:right-[6%] @3xl:left-[7%] @3xl:top-[9%] dark:border-white/10 dark:bg-white/5">
        <section className="flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] bg-background shadow-[0_30px_80px_rgba(20,30,40,0.25)]">
          <div className="h-full overflow-x-hidden overflow-y-auto px-3 pt-6 pb-14 @xl:px-8 @xl:pt-8 @3xl:px-14 @3xl:pt-11">
            <header className="flex flex-wrap items-center justify-between gap-3 px-2 pb-4 @xl:px-3">
              <h2 className="font-heading text-[26px] leading-none font-medium tracking-[-0.015em] @xl:text-[28px]">
                Events
              </h2>
              <div
                role="tablist"
                aria-label="Filter events"
                className="flex gap-1 rounded-[var(--radius-md)] bg-[#F1F1F3] p-1 dark:bg-white/[0.06]"
              >
                {(["upcoming", "past"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="tab"
                    aria-selected={filter === f}
                    onClick={() => {
                      setFilter(f);
                      setOpen(null);
                    }}
                    className={cn(
                      "drape-press flex h-8 items-center gap-1.5 rounded-[9px] px-3 text-[13px] font-medium capitalize transition-colors",
                      filter === f
                        ? "bg-background text-foreground shadow-[0_1px_2px_rgba(20,20,30,0.1)]"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {f}
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      {counts[f]}
                    </span>
                  </button>
                ))}
              </div>
            </header>
            <ul key={filter} className="grid gap-1">
              {list.map((e, i) => (
                <Row
                  key={e.id}
                  e={e}
                  index={i}
                  open={open === e.id}
                  onToggle={() => setOpen((o) => (o === e.id ? null : e.id))}
                />
              ))}
            </ul>
            <p className="px-2 pt-5 font-mono text-[11px] tracking-[0.04em] text-muted-foreground uppercase @xl:px-3">
              Fieldnotes · design meetups since 2019
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
