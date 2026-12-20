"use client";

import { ArrowUpRight } from "lucide-react";
import { type KeyboardEvent, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Roster: the team section of an invented product studio, Kiln. A dark panel with the team as a
 * column of large names. Point at a name (or arrow to it) and it lights up, the role rises in on
 * the left and a drawn portrait wipes in on the right. On phones a tap opens the role and
 * portrait under the name.
 */

type Hair = "short" | "bun" | "long" | "curly" | "wrap" | "buzz";
type Person = {
  name: string;
  role: string;
  city: string;
  since: string;
  look: {
    skin: string;
    hair: string;
    style: Hair;
    shirt: string;
    bg: string;
    glasses?: boolean;
    beard?: boolean;
  };
};

const TEAM: Person[] = [
  {
    name: "Amara Okafor",
    role: "Founder & Creative Director",
    city: "Lagos",
    since: "2017",
    look: { skin: "#6B4428", hair: "#1B1210", style: "curly", shirt: "#E9A23B", bg: "#3A4A3F" },
  },
  {
    name: "Mateo Álvarez",
    role: "Head of Engineering",
    city: "Madrid",
    since: "2018",
    look: { skin: "#C68E64", hair: "#2A1A12", style: "short", shirt: "#2F4A6B", bg: "#C9B8A6" },
  },
  {
    name: "Priya Raman",
    role: "Design Lead",
    city: "Bengaluru",
    since: "2019",
    look: { skin: "#A86F4C", hair: "#17100C", style: "long", shirt: "#B6463A", bg: "#E5D3C0" },
  },
  {
    name: "Jonas Lindqvist",
    role: "Staff Engineer",
    city: "Stockholm",
    since: "2019",
    look: {
      skin: "#EBC3A5",
      hair: "#C9A35E",
      style: "short",
      shirt: "#3E5248",
      bg: "#8FA6B5",
      glasses: true,
    },
  },
  {
    name: "Hana Watanabe",
    role: "Head of Operations",
    city: "Tokyo",
    since: "2020",
    look: { skin: "#E7BE9C", hair: "#1E1A1A", style: "bun", shirt: "#F1EDE6", bg: "#5B4B63" },
  },
  {
    name: "Yusuf Demir",
    role: "Product Manager",
    city: "Istanbul",
    since: "2021",
    look: {
      skin: "#C99A72",
      hair: "#2B211B",
      style: "buzz",
      shirt: "#7A3B2E",
      bg: "#D7C68E",
      beard: true,
    },
  },
  {
    name: "Leila Haddad",
    role: "Brand Designer",
    city: "Beirut",
    since: "2022",
    look: { skin: "#C08A63", hair: "#3E6B6A", style: "wrap", shirt: "#E6D8C6", bg: "#B9674A" },
  },
  {
    name: "Kofi Mensah",
    role: "Engineering Manager",
    city: "Accra",
    since: "2023",
    look: { skin: "#5A3A24", hair: "#140E0B", style: "buzz", shirt: "#D8D2C4", bg: "#2F3F5C" },
  },
];

const CSS = `
@keyframes roster-wipe { from { clip-path: inset(100% 0 0 0); } }
@keyframes roster-zoom { from { transform: scale(1.16) translateY(5%); } }
@keyframes roster-rise { from { transform: translateY(105%); } }
@keyframes roster-open { from { opacity: 0; transform: translateY(-6px); } }
.roster-wipe { animation: roster-wipe 620ms cubic-bezier(0.7, 0, 0.2, 1) both; }
.roster-zoom { transform-origin: 50% 70%; animation: roster-zoom 900ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
.roster-rise { animation: roster-rise 480ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
.roster-rise-2 { animation-delay: 60ms; }
.roster-open { animation: roster-open 360ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
.roster-name { transition: color 260ms ease, transform 420ms cubic-bezier(0.2, 0.7, 0.2, 1); }
@media (prefers-reduced-motion: reduce) {
  .roster-wipe, .roster-zoom, .roster-rise, .roster-open { animation: none; }
  .roster-name { transition: none; }
}
`;

const r2 = (v: number) => Math.round(v * 100) / 100;
const CURLS = Array.from({ length: 11 }, (_, i) => {
  const a = Math.PI * (0.95 + (i / 10) * 1.1);
  return { x: r2(60 + Math.cos(a) * 25), y: r2(60 + Math.sin(a) * 27), r: i % 2 ? 9 : 10 };
});

function Portrait({ look, className }: { look: Person["look"]; className?: string }) {
  const { skin, hair, style, shirt, bg, glasses, beard } = look;
  return (
    <svg viewBox="0 0 120 150" className={cn("block size-full", className)} aria-hidden>
      <rect width="120" height="150" fill={bg} />
      {style === "long" ? (
        <path
          d="M33 70 C30 40 45 33 60 33 C76 33 90 41 87 70 L92 116 C80 120 70 112 70 98 L50 98 C50 112 40 120 28 116 Z"
          fill={hair}
        />
      ) : null}
      {style === "wrap" ? (
        <path
          d="M32 72 C30 42 45 32 60 32 C75 32 90 42 88 72 C88 98 80 110 60 112 C40 110 32 98 32 72 Z"
          fill={hair}
        />
      ) : null}
      {style === "curly"
        ? CURLS.map((c) => <circle key={`${c.x}-${c.y}`} cx={c.x} cy={c.y} r={c.r} fill={hair} />)
        : null}
      <path d="M8 150 C12 118 34 104 60 104 C86 104 108 118 112 150 Z" fill={shirt} />
      <path d="M48 104 C52 112 68 112 72 104 L70 96 L50 96 Z" fill={skin} />
      <path d="M48 104 C52 112 68 112 72 104 L70 96 L50 96 Z" fill="#000" opacity="0.12" />
      <rect x="50" y="80" width="20" height="24" rx="8" fill={skin} />
      <rect x="50" y="80" width="20" height="24" rx="8" fill="#000" opacity="0.1" />
      <ellipse cx="37" cy="68" rx="4" ry="6" fill={skin} />
      <ellipse cx="83" cy="68" rx="4" ry="6" fill={skin} />
      <ellipse cx="60" cy="64" rx="22" ry="26" fill={skin} />
      <ellipse cx="53" cy="56" rx="9" ry="7" fill="#fff" opacity="0.08" />
      {beard ? (
        <path
          d="M39 66 C40 84 49 92 60 92 C71 92 80 84 81 66 C78 76 72 80 60 80 C48 80 42 76 39 66 Z"
          fill={hair}
        />
      ) : null}
      {style === "short" || style === "bun" ? (
        <path
          d="M37 62 C35 42 47 34 61 34 C75 34 86 44 83 60 C80 52 70 47 60 48 C50 48 42 53 37 62 Z"
          fill={hair}
        />
      ) : null}
      {style === "bun" ? <circle cx="60" cy="30" r="10" fill={hair} /> : null}
      {style === "long" ? (
        <path d="M37 62 C38 44 50 37 62 37 C74 37 84 45 83 62 C72 52 54 48 37 62 Z" fill={hair} />
      ) : null}
      {style === "buzz" ? (
        <path
          d="M38 58 C38 44 48 38 60 38 C72 38 82 44 82 58 C76 50 68 47 60 47 C52 47 44 50 38 58 Z"
          fill={hair}
          opacity="0.85"
        />
      ) : null}
      {style === "curly" ? (
        <path d="M38 58 C40 44 50 38 60 38 C70 38 80 44 82 58 C74 50 46 50 38 58 Z" fill={hair} />
      ) : null}
      {style === "wrap" ? (
        <path d="M38 60 C40 44 50 40 60 40 C70 40 80 44 82 60 C72 51 48 51 38 60 Z" fill={hair} />
      ) : null}
      {glasses ? (
        <g fill="none" stroke="#1D1D1B" strokeWidth="1.6">
          <circle cx="51" cy="65" r="6" />
          <circle cx="69" cy="65" r="6" />
          <path d="M57 65 H63" />
        </g>
      ) : null}
    </svg>
  );
}

export function RosterShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [active, setActive] = useState(4);
  const [prev, setPrev] = useState(4);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const person = TEAM[active];

  const pick = (i: number) => {
    if (i === active) return;
    setPrev(active);
    setActive(i);
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + TEAM.length) % TEAM.length;
    pick(n);
    refs.current[n]?.focus();
  };

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="roster-css" precedence="medium">
        {CSS}
      </style>
      <div className="absolute inset-0 overflow-x-hidden overflow-y-auto [scrollbar-width:thin]">
        <div className="flex min-h-full flex-col px-5 py-6 @xl:px-8 @3xl:px-12">
          <header
            className="drape-enter flex items-baseline justify-between gap-4 border-b pb-4"
            style={at(0)}
          >
            <p className="text-[13px] font-semibold">
              Kiln <span className="font-normal text-muted-foreground">/ The team</span>
            </p>
            <p className="font-mono text-[12px] text-muted-foreground">08 people · 8 cities</p>
          </header>

          <div className="grid flex-1 items-center gap-6 py-8 @2xl:grid-cols-[1fr_auto_1fr] @2xl:py-6">
            {/* role, desktop */}
            <div className="hidden min-w-0 self-center @2xl:block" aria-live="polite">
              <p className="overflow-hidden font-mono text-[12px] text-[#B04A1F] dark:text-[#FF9466]">
                <span key={`n${active}`} className="roster-rise block">
                  {String(active + 1).padStart(2, "0")} / {String(TEAM.length).padStart(2, "0")}
                </span>
              </p>
              <p className="mt-2 overflow-hidden text-[15px] font-semibold">
                <span key={`r${active}`} className="roster-rise roster-rise-2 block">
                  {person.role}
                </span>
              </p>
              <p className="mt-1 overflow-hidden text-[13px] text-muted-foreground">
                <span key={`c${active}`} className="roster-rise roster-rise-2 block">
                  {person.city} · since {person.since}
                </span>
              </p>
            </div>

            {/* names */}
            <ul className="min-w-0">
              {TEAM.map((p, i) => {
                const on = i === active;
                return (
                  <li key={p.name} className="drape-enter" style={at(1 + i * 0.5)}>
                    <button
                      ref={(el) => {
                        refs.current[i] = el;
                      }}
                      type="button"
                      aria-current={on ? "true" : undefined}
                      onMouseEnter={() => pick(i)}
                      onFocus={() => pick(i)}
                      onClick={() => pick(i)}
                      onKeyDown={(e) => onKey(e, i)}
                      className={cn(
                        "roster-name block max-w-full text-left font-heading text-[30px] leading-[1.12] font-semibold tracking-[-0.035em] outline-none @xl:text-[36px] @2xl:text-[34px] @3xl:text-[46px]",
                        on
                          ? "translate-x-3 text-foreground"
                          : "text-muted-foreground hover:text-foreground focus-visible:text-foreground",
                      )}
                    >
                      {p.name}
                    </button>
                    {on ? (
                      <div className="roster-open flex items-end gap-4 pt-2 pb-4 pl-3 @2xl:hidden">
                        <div className="roster-wipe w-[104px] shrink-0 overflow-hidden rounded-[var(--radius-md)]">
                          <div className="roster-zoom aspect-[4/5]">
                            <Portrait look={p.look} />
                          </div>
                        </div>
                        <div className="min-w-0 pb-1">
                          <p className="font-mono text-[12px] text-[#B04A1F] dark:text-[#FF9466]">
                            {String(i + 1).padStart(2, "0")} /{" "}
                            {String(TEAM.length).padStart(2, "0")}
                          </p>
                          <p className="mt-1 text-[14px] font-semibold">{p.role}</p>
                          <p className="text-[13px] text-muted-foreground">
                            {p.city} · since {p.since}
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            {/* portrait, desktop */}
            <div className="hidden justify-end @2xl:flex">
              <div className="relative aspect-[4/5] w-[150px] overflow-hidden rounded-[var(--radius-lg)] @3xl:w-[196px]">
                <Portrait look={TEAM[prev].look} className="absolute inset-0" />
                <div key={active} className="roster-wipe absolute inset-0 overflow-hidden">
                  <div className="roster-zoom size-full">
                    <Portrait look={person.look} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <footer
            className="drape-enter flex flex-wrap items-center justify-between gap-3 border-t pt-4"
            style={at(6)}
          >
            <p className="text-[13px] text-muted-foreground">
              Three open roles: iOS engineer, producer, type designer.
            </p>
            <ActionButton
              toast="Opening the three open roles at Kiln"
              done="Opened"
              size="sm"
              className="h-9 rounded-full px-4 text-[13px] font-semibold"
            >
              See open roles
              <ArrowUpRight className="size-4" />
            </ActionButton>
          </footer>
        </div>
      </div>
    </div>
  );
}
