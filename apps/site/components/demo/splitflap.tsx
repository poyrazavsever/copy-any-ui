"use client";

import { ArrowRight } from "lucide-react";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Splitflap: the hero of a scheduling product for remote teams. One black departure board,
 * every character drawn as dots on a 5x7 matrix. Values scramble into place when they change,
 * the minutes tick live, and the tabs swap what the board shows.
 */

/* ------------------------------------------------------------ the matrix font */

const FONT: Record<string, string> = {
  "0": "01110 10001 10011 10101 11001 10001 01110",
  "1": "00100 01100 00100 00100 00100 00100 01110",
  "2": "01110 10001 00001 00010 00100 01000 11111",
  "3": "11111 00010 00100 00010 00001 10001 01110",
  "4": "00010 00110 01010 10010 11111 00010 00010",
  "5": "11111 10000 11110 00001 00001 10001 01110",
  "6": "00110 01000 10000 11110 10001 10001 01110",
  "7": "11111 00001 00010 00100 01000 01000 01000",
  "8": "01110 10001 10001 01110 10001 10001 01110",
  "9": "01110 10001 10001 01111 00001 00010 01100",
  A: "01110 10001 10001 11111 10001 10001 10001",
  B: "11110 10001 10001 11110 10001 10001 11110",
  C: "01110 10001 10000 10000 10000 10001 01110",
  D: "11100 10010 10001 10001 10001 10010 11100",
  E: "11111 10000 10000 11110 10000 10000 11111",
  F: "11111 10000 10000 11110 10000 10000 10000",
  G: "01110 10001 10000 10111 10001 10001 01111",
  H: "10001 10001 10001 11111 10001 10001 10001",
  I: "01110 00100 00100 00100 00100 00100 01110",
  J: "00111 00010 00010 00010 00010 10010 01100",
  K: "10001 10010 10100 11000 10100 10010 10001",
  L: "10000 10000 10000 10000 10000 10000 11111",
  M: "10001 11011 10101 10101 10001 10001 10001",
  N: "10001 10001 11001 10101 10011 10001 10001",
  O: "01110 10001 10001 10001 10001 10001 01110",
  P: "11110 10001 10001 11110 10000 10000 10000",
  Q: "01110 10001 10001 10001 10101 10010 01101",
  R: "11110 10001 10001 11110 10100 10010 10001",
  S: "01111 10000 10000 01110 00001 00001 11110",
  T: "11111 00100 00100 00100 00100 00100 00100",
  U: "10001 10001 10001 10001 10001 10001 01110",
  V: "10001 10001 10001 10001 10001 01010 00100",
  W: "10001 10001 10001 10101 10101 10101 01010",
  X: "10001 10001 01010 00100 01010 10001 10001",
  Y: "10001 10001 10001 01010 00100 00100 00100",
  Z: "11111 00001 00010 00100 01000 10000 11111",
  ":": "00000 01100 01100 00000 01100 01100 00000",
  "-": "00000 00000 00000 11111 00000 00000 00000",
  ".": "00000 00000 00000 00000 00000 01100 01100",
  "/": "00000 00001 00010 00100 01000 10000 00000",
  "+": "00000 00100 00100 11111 00100 00100 00000",
};

const R = 0.38;
/** Every glyph as one path of little circles, built once. */
const PATHS: Record<string, string> = Object.fromEntries(
  Object.entries(FONT).map(([ch, rows]) => {
    let d = "";
    rows.split(" ").forEach((row, y) => {
      for (let x = 0; x < 5; x++) {
        if (row[x] === "1") {
          const cx = x + 0.5 - R;
          const cy = y + 0.5;
          d += `M${cx} ${cy}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 ${-R * 2} 0`;
        }
      }
    });
    return [ch, d];
  }),
);

const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Scrambles from the previous text to the new one, settling left to right. */
function useScramble(target: string) {
  const [shown, setShown] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    const from = prev.current;
    prev.current = target;
    if (from === target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(target);
      return;
    }
    const start = Date.now();
    const settle = target
      .split("")
      .map((c, i) => (c === from[i] ? 0 : 160 + i * 38 + Math.random() * 160));
    const id = setInterval(() => {
      const t = Date.now() - start;
      let done = true;
      const out = target
        .split("")
        .map((c, i) => {
          if (t >= settle[i] || c === " ") return c;
          done = false;
          return POOL[Math.floor(Math.random() * POOL.length)];
        })
        .join("");
      setShown(out);
      if (done) clearInterval(id);
    }, 55);
    return () => clearInterval(id);
  }, [target]);
  return shown;
}

function Cell({ ch, blink }: { ch: string; blink?: boolean }) {
  const d = PATHS[ch];
  return (
    <span className="splitflap-cell relative block aspect-[5/7]">
      {d ? (
        <svg
          key={ch}
          aria-hidden
          viewBox="0 0 5 7"
          className={cn("splitflap-flip absolute inset-0 size-full", blink && "splitflap-blink")}
        >
          <path d={d} fill="currentColor" />
        </svg>
      ) : null}
    </span>
  );
}

function Row({
  time,
  text,
  cols,
  tone,
  live,
  label,
  onClick,
  active,
}: {
  time: string;
  text: string;
  cols: number;
  tone?: "accent";
  live?: boolean;
  label: string;
  onClick?: () => void;
  active?: boolean;
}) {
  const t = useScramble(time);
  const s = useScramble(text.padEnd(cols).slice(0, cols));
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      aria-label={label}
      aria-pressed={onClick ? active : undefined}
      className={cn(
        "splitflap-row grid w-full items-center gap-x-[0.9%] text-left",
        onClick && "cursor-pointer",
        tone === "accent" ? "text-[#9A5B00] dark:text-[#FFB224]" : "text-foreground",
      )}
      style={{ gridTemplateColumns: `repeat(${cols + 6}, minmax(0, 1fr))` } as CSSProperties}
    >
      {t.split("").map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed matrix positions
        <Cell key={`t${i}`} ch={c} blink={live && i === 2} />
      ))}
      <span aria-hidden />
      {s.split("").map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed matrix positions
        <Cell key={`s${i}`} ch={c} />
      ))}
    </Tag>
  );
}

/* ------------------------------------------------------------------- data */

type City = { long: string; short: string; offset: number; tz: string };

const CITIES: City[] = [
  { long: "LOS ANGELES", short: "LA", offset: -480, tz: "GMT-8" },
  { long: "NEW YORK", short: "NEW YORK", offset: -300, tz: "GMT-5" },
  { long: "LONDON", short: "LONDON", offset: 0, tz: "GMT+0" },
  { long: "DUBAI", short: "DUBAI", offset: 240, tz: "GMT+4" },
  { long: "TOKYO", short: "TOKYO", offset: 540, tz: "GMT+9" },
  { long: "SAO PAULO", short: "SAO PAULO", offset: -180, tz: "GMT-3" },
  { long: "BERLIN", short: "BERLIN", offset: 60, tz: "GMT+1" },
  { long: "MUMBAI", short: "MUMBAI", offset: 330, tz: "GMT+5:30" },
  { long: "SINGAPORE", short: "SINGAPORE", offset: 480, tz: "GMT+8" },
  { long: "SYDNEY", short: "SYDNEY", offset: 660, tz: "GMT+11" },
  { long: "NAIROBI", short: "NAIROBI", offset: 180, tz: "GMT+3" },
  { long: "MEXICO CITY", short: "MEXICO", offset: -360, tz: "GMT-6" },
  { long: "REYKJAVIK", short: "REYKJAVIK", offset: 0, tz: "GMT+0" },
];

const TEAM = [
  { name: "MAYA", city: 0 },
  { name: "IKER", city: 1 },
  { name: "PRIYA", city: 2 },
  { name: "OMAR", city: 3 },
  { name: "KENJI", city: 4 },
];

/** A fixed first frame (Mon 21 Dec, 13:28 UTC), so server and client agree; the clock goes live on mount. */
const BASE = Date.UTC(2026, 11, 21, 13, 28);
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const pad = (n: number) => String(n).padStart(2, "0");
const minutesUtc = (ms: number) => Math.floor(ms / 60000) % 1440;
const local = (ms: number, offset: number) => (((minutesUtc(ms) + offset) % 1440) + 1440) % 1440;
const hhmm = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

function status(hour: number) {
  if (hour >= 9 && hour < 18) return { long: "ONLINE", short: "ON", on: true };
  if (hour >= 7 && hour < 23) return { long: "AWAY", short: "AWAY", on: false };
  return { long: "ASLEEP", short: "OFF", on: false };
}

/** The five best UTC hours to meet, by how many teammates are awake (07:00 to 22:00 local). */
const SLOTS = (() => {
  const rows = Array.from({ length: 24 }, (_, h) => ({
    h,
    n: TEAM.filter((p) => {
      const lh = (((h * 60 + CITIES[p.city].offset) % 1440) + 1440) % 1440;
      return lh >= 7 * 60 && lh < 22 * 60;
    }).length,
  }));
  const best = [...rows].sort((a, b) => b.n - a.n || a.h - b.h).slice(0, 5);
  return best.sort((a, b) => a.h - b.h);
})();

type Tab = "world" | "team" | "overlap";
const TABS: Array<{ key: Tab; label: string }> = [
  { key: "team", label: "Team" },
  { key: "overlap", label: "Overlap" },
  { key: "world", label: "World time" },
];

/* ------------------------------------------------------------------- board */

function Board() {
  const [now, setNow] = useState(BASE);
  const [tab, setTab] = useState<Tab>("world");
  const [slots, setSlots] = useState([0, 1, 2, 3, 4]);
  const [home, setHome] = useState(2);
  const cursor = useRef(5);
  const turn = useRef(0);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // On the world tab, one row hands over to another city every few seconds.
  useEffect(() => {
    if (tab !== "world") return;
    const id = setInterval(() => {
      setSlots((s) => {
        const next = [...s];
        let c = cursor.current % CITIES.length;
        while (next.includes(c) || c === home) c = (c + 1) % CITIES.length;
        let i = turn.current % 5;
        if (next[i] === home) i = (i + 1) % 5;
        next[i] = c;
        cursor.current = c + 1;
        turn.current = i + 1;
        return next;
      });
    }, 4200);
    return () => clearInterval(id);
  }, [tab, home]);

  const homeCity = CITIES[home];
  const rows = useMemo(() => {
    if (tab === "world") {
      return slots.map((c) => {
        const city = CITIES[c];
        return {
          key: `w${c}`,
          time: hhmm(local(now, city.offset)),
          long: city.long,
          short: city.short,
          live: true,
          accent: c === home,
          city: c,
          label: `${city.long}, ${hhmm(local(now, city.offset))}`,
        };
      });
    }
    if (tab === "team") {
      return TEAM.map((p) => {
        const m = local(now, CITIES[p.city].offset);
        const st = status(Math.floor(m / 60));
        return {
          key: `t${p.name}`,
          time: hhmm(m),
          long: `${p.name.padEnd(7)}${st.long}`,
          short: `${p.name.padEnd(5)}${st.short}`,
          live: true,
          accent: st.on,
          city: -1,
          label: `${p.name}, ${st.long.toLowerCase()}, ${hhmm(m)}`,
        };
      });
    }
    const top = Math.max(...SLOTS.map((s) => s.n));
    return SLOTS.map((s) => {
      const m = (((s.h * 60 + homeCity.offset) % 1440) + 1440) % 1440;
      return {
        key: `o${s.h}`,
        time: hhmm(m),
        long: `${s.n} OF 5 AWAKE`,
        short: `${s.n}/5 AWAKE`,
        live: false,
        accent: s.n === top,
        city: -1,
        label: `${hhmm(m)}, ${s.n} of 5 awake`,
      };
    });
  }, [tab, slots, now, home, homeCity.offset]);

  const d = new Date(now + homeCity.offset * 60000);
  const date = `${DAYS[d.getUTCDay()]}, ${pad(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]}`;
  const active = TABS.findIndex((t) => t.key === tab);

  return (
    <div
      className="drape-enter flex flex-col gap-4 rounded-[var(--radius-lg)] border bg-card p-3.5 @xl:gap-4 @xl:p-5"
      style={at(2)}
    >
      <div className="flex items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Board"
          className="splitflap-tabs relative grid grid-cols-3 rounded-full bg-foreground/[0.07] p-1"
          style={{ "--i": active } as CSSProperties}
        >
          <span
            aria-hidden
            className="splitflap-pill absolute inset-y-1 left-1 rounded-full bg-background shadow-sm dark:bg-foreground/[0.14]"
          />
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "relative z-10 rounded-full px-2.5 py-1 text-xs whitespace-nowrap transition-colors @xl:px-3.5",
                tab === t.key ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground uppercase">
          <span className="splitflap-live size-1.5 rounded-full bg-[#C47A00] dark:bg-[#FFB224]" />
          Live
        </span>
      </div>

      <ul className="mx-auto grid w-full max-w-[42rem] gap-2.5 @xl:gap-3.5">
        {rows.map((r, i) => (
          // Rows keep their slot, so a new value scrambles in place instead of remounting.
          // biome-ignore lint/suspicious/noArrayIndexKey: board slots are positional
          <li key={i}>
            <div className="@xl:hidden">
              <Row
                time={r.time}
                text={r.short}
                cols={9}
                live={r.live}
                tone={r.accent ? "accent" : undefined}
                label={r.label}
                active={r.city === home}
                onClick={r.city >= 0 ? () => setHome(r.city) : undefined}
              />
            </div>
            <div className="hidden @xl:block">
              <Row
                time={r.time}
                text={r.long}
                cols={16}
                live={r.live}
                tone={r.accent ? "accent" : undefined}
                label={r.label}
                active={r.city === home}
                onClick={r.city >= 0 ? () => setHome(r.city) : undefined}
              />
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
        <span className="rounded-full border px-3 py-1">
          {tab === "world"
            ? "Tap a city to set home"
            : tab === "team"
              ? "Amber: working now"
              : `Times in ${homeCity.long.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}`}
        </span>
        <span key={home} className="drape-swap rounded-full border px-3 py-1">
          Home · {homeCity.short.charAt(0) + homeCity.short.slice(1).toLowerCase()} · {homeCity.tz}
        </span>
        <span className="hidden rounded-full border px-3 py-1 @xl:inline">{date}</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- hero */

const CSS = `
.splitflap-cell {
  background-image: radial-gradient(circle closest-side, var(--splitflap-off) 74%, transparent 80%);
  background-size: 20% calc(100% / 7);
  --splitflap-off: color-mix(in oklab, var(--foreground) 9%, transparent);
}
.splitflap-row:hover .splitflap-cell, .splitflap-row:focus-visible .splitflap-cell {
  --splitflap-off: color-mix(in oklab, var(--foreground) 16%, transparent);
}
.splitflap-row:focus-visible { outline: 2px solid var(--ring); outline-offset: 4px; border-radius: 4px; }
.splitflap-flip { animation: splitflap-flip 140ms steps(3, end) both; transform-origin: 50% 50%; }
@keyframes splitflap-flip {
  from { transform: scaleY(0.25); opacity: 0.35; }
}
.splitflap-blink { animation: splitflap-blink 1s steps(1, end) infinite; }
@keyframes splitflap-blink { 50% { opacity: 0.15; } }
.splitflap-pill {
  width: calc((100% - 0.5rem) / 3);
  transform: translateX(calc(var(--i) * 100%));
  transition: transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.splitflap-live { animation: splitflap-live 1.6s ease-in-out infinite; }
@keyframes splitflap-live { 50% { opacity: 0.3; } }
@media (prefers-reduced-motion: reduce) {
  .splitflap-flip, .splitflap-blink, .splitflap-live { animation: none; }
  .splitflap-pill { transition: none; }
}
`;

function Mark() {
  return (
    <svg aria-hidden viewBox="0 0 5 7" className="h-5 w-auto text-foreground">
      <path d={PATHS.H} fill="currentColor" />
    </svg>
  );
}

export function SplitflapShell(_props: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="splitflap-css" precedence="medium">
        {CSS}
      </style>
      <div className="flex h-full flex-col overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <header className="flex items-center gap-6 px-5 py-4 @3xl:px-10">
          <button
            type="button"
            className="flex items-center gap-2 font-heading text-[17px] font-semibold tracking-tight"
          >
            <Mark />
            Hourline
          </button>
          <nav aria-label="Main" className="hidden gap-5 text-sm text-muted-foreground @2xl:flex">
            {["Product", "Pricing", "Changelog"].map((l) => (
              <button type="button" key={l} className="transition-colors hover:text-foreground">
                {l}
              </button>
            ))}
          </nav>
          <button
            type="button"
            className="ml-auto text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Sign in
          </button>
        </header>

        <section className="grid gap-5 px-5 pt-2 pb-5 @3xl:grid-cols-[1fr_auto] @3xl:items-end @3xl:px-10 @3xl:pt-4">
          <div className="drape-enter" style={at(0)}>
            <p className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              Scheduling for teams in 5+ time zones
            </p>
            <h1 className="max-w-[18ch] font-heading text-[30px] leading-[1.04] font-semibold tracking-[-0.02em] @xl:text-[38px] @3xl:text-[40px]">
              Meet when everyone is actually awake.
            </h1>
            <p className="mt-3 max-w-[60ch] text-[15px] text-muted-foreground">
              Hourline finds the hours your whole team is awake, then books them.
            </p>
          </div>
          <div className="drape-enter flex flex-wrap items-center gap-2.5" style={at(1)}>
            <ActionButton
              toast="Workspace ready. Invite your first teammate."
              done="Ready"
              className="h-10 rounded-full px-5 text-[13px] font-medium"
            >
              Start free
            </ActionButton>
            <button
              type="button"
              className="drape-press inline-flex h-10 items-center gap-1.5 rounded-full border border-foreground/25 px-5 text-[13px] font-medium transition-colors hover:bg-foreground/[0.06]"
            >
              See a live board
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        </section>

        <div className="px-3 pb-5 @xl:px-5 @3xl:px-10">
          <Board />
        </div>
      </div>
    </div>
  );
}
