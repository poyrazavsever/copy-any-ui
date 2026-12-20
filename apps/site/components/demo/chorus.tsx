"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type CSSProperties, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { Page } from "./parts";

/*
 * Chorus: the customer-stories section of a hiring tool. A pale stone panel, a two-line heading,
 * a grid of greyscale portrait tiles and one white quote card resting on top of the grid. The
 * tile of whoever is speaking turns tangerine; the quote crossfades on a slow autoplay.
 */

const TANGERINE = "#F2994A";
const AUTOPLAY_MS = 5200;

type Person = {
  name: string;
  role: string;
  company: string;
  quote: string;
  hair: "short" | "curly" | "bun" | "long" | "buzz";
  glasses?: boolean;
  shirt: string;
  skin: string;
};

const PEOPLE: Person[] = [
  {
    name: "Tomas Ferreira",
    role: "Talent lead, Brightwell",
    company: "Brightwell",
    quote:
      "We cut time-to-offer from 41 days to 19. The scorecards stopped our panels arguing about gut feel.",
    hair: "short",
    shirt: "#2B2A27",
    skin: "#CFC8BE",
  },
  {
    name: "Amir Haddad",
    role: "Head of People, Oakline",
    company: "Oakline",
    quote:
      "Posting a role used to be a week of email. Now the hiring manager drafts it and I approve it from my phone.",
    hair: "buzz",
    shirt: "#E9E6E0",
    skin: "#BDB4A8",
  },
  {
    name: "Jun Park",
    role: "Recruiter, Halvard Labs",
    company: "Halvard Labs",
    quote:
      "Every candidate gets a reply within two days, even the ones we pass on. Our review scores went from 3.1 to 4.6.",
    hair: "curly",
    glasses: true,
    shirt: "#D8D4CC",
    skin: "#D6D0C6",
  },
  {
    name: "Lena Vogt",
    role: "COO, Fernpath",
    company: "Fernpath",
    quote:
      "We hired 14 engineers in one quarter with a team of two recruiters. I did not think that was possible.",
    hair: "bun",
    shirt: "#C9C5BD",
    skin: "#CDC5BA",
  },
  {
    name: "Priya Nair",
    role: "Engineering manager, Tidewater",
    company: "Tidewater",
    quote:
      "Interview kits mean every panel asks the same questions. Our offer acceptance rate is up 22 points.",
    hair: "long",
    glasses: true,
    shirt: "#ECEAE5",
    skin: "#C4BBAF",
  },
];

const CSS = `
.chorus-tile { transition: background-color 520ms ease, transform 520ms ease; }
.chorus-tile:hover { transform: translateY(-2px); }
.chorus-fade { animation: chorus-fade 640ms ease both; }
@keyframes chorus-fade {
  from { opacity: 0; transform: translateY(6px); filter: blur(2px); }
  to { opacity: 1; transform: none; filter: none; }
}
.chorus-bar { transform-origin: left; animation: chorus-bar ${AUTOPLAY_MS}ms linear both; }
.chorus-paused .chorus-bar { animation-play-state: paused; }
@keyframes chorus-bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.chorus-in { animation: chorus-in 760ms cubic-bezier(0.25, 0.1, 0.25, 1) both; animation-delay: var(--chorus-d); }
@keyframes chorus-in {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .chorus-fade, .chorus-bar, .chorus-in { animation: none !important; }
  .chorus-tile { transition: none; }
}
`;

/* --------------------------------------------------------------- portrait */

function Bust({ p, className }: { p: Person; className?: string }) {
  const hair = "#2A2926";
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      aria-hidden
      preserveAspectRatio="xMidYMax meet"
    >
      {/* shoulders */}
      <path d="M14 120c2-24 20-34 46-34s44 10 46 34z" fill={p.shirt} />
      <path d="M50 86h20v8c-3 4-17 4-20 0z" fill={p.skin} opacity="0.9" />
      {/* neck + head */}
      <rect x="51" y="66" width="18" height="24" rx="8" fill={p.skin} />
      {p.hair === "long" ? (
        <path d="M33 52c0-22 12-32 27-32s27 10 27 32v34H33z" fill={hair} />
      ) : null}
      <ellipse cx="60" cy="52" rx="20" ry="24" fill={p.skin} />
      {p.hair === "short" ? (
        <path
          d="M39 48c-1-16 9-24 22-24 12 0 21 7 20 22-5-7-12-10-21-10-8 0-15 4-21 12z"
          fill={hair}
        />
      ) : null}
      {p.hair === "buzz" ? (
        <path
          d="M40 46c0-14 9-21 20-21s20 7 20 21c-5-6-12-8-20-8s-15 2-20 8z"
          fill={hair}
          opacity="0.8"
        />
      ) : null}
      {p.hair === "curly" ? (
        <g fill={hair}>
          <circle cx="44" cy="36" r="8" />
          <circle cx="54" cy="29" r="9" />
          <circle cx="66" cy="29" r="9" />
          <circle cx="76" cy="37" r="8" />
          <circle cx="40" cy="45" r="5" />
          <circle cx="80" cy="45" r="5" />
        </g>
      ) : null}
      {p.hair === "bun" ? (
        <g fill={hair}>
          <circle cx="60" cy="22" r="8" />
          <path d="M39 50c-1-16 9-24 21-24s22 8 21 24c-4-9-11-14-21-14s-17 5-21 14z" />
        </g>
      ) : null}
      {p.hair === "long" ? (
        <path d="M40 46c2-12 10-18 20-18s18 6 20 18c-7-6-13-9-20-9s-13 3-20 9z" fill={hair} />
      ) : null}
      {/* face */}
      <circle cx="52.5" cy="53" r="1.8" fill="#26241F" />
      <circle cx="67.5" cy="53" r="1.8" fill="#26241F" />
      <path
        d="M54 65c3.5 2.6 8.5 2.6 12 0"
        fill="none"
        stroke="#5E574D"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {p.glasses ? (
        <g fill="none" stroke="#26241F" strokeWidth="1.6">
          <circle cx="52.5" cy="53" r="6" />
          <circle cx="67.5" cy="53" r="6" />
          <path d="M58.5 53h3" />
        </g>
      ) : null}
    </svg>
  );
}

/* ---------------------------------------------------------------- section */

export function ChorusShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const p = PEOPLE[i];
  const go = (d: number) => setI((v) => (v + d + PEOPLE.length) % PEOPLE.length);

  // `i` is a dependency on purpose: every new story restarts the autoplay timer.
  // biome-ignore lint/correctness/useExhaustiveDependencies: restart per story
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((v) => (v + 1) % PEOPLE.length), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [i, paused]);

  const tile = (idx: number) => {
    const person = PEOPLE[idx];
    const on = idx === i;
    return (
      <button
        key={person.name}
        type="button"
        aria-label={`Read ${person.name}'s story`}
        aria-pressed={on}
        onClick={() => setI(idx)}
        className={cn(
          "chorus-tile chorus-in relative h-24 overflow-hidden rounded-[var(--radius-md)] @xl:h-32 @2xl:h-[11.5rem]",
          on ? "" : "bg-[#DEDBD4] dark:bg-[#2A2926]",
        )}
        style={
          {
            ...(on ? { background: TANGERINE } : {}),
            "--chorus-d": `${200 + idx * 90}ms`,
          } as CSSProperties
        }
      >
        <Bust p={person} className="absolute inset-x-0 bottom-0 mx-auto h-[92%] w-full" />
      </button>
    );
  };

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="chorus-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-x-hidden overflow-y-auto px-4 py-7 @xl:px-8 @3xl:px-12 @3xl:py-10">
        <h2
          className="chorus-in max-w-[34rem] font-heading text-[1.6rem] leading-[1.12] tracking-[-0.015em] @xl:text-[2rem]"
          style={{ "--chorus-d": "0ms" } as CSSProperties}
        >
          Hiring teams close roles sooner with Shortlist.
          <span className="block text-muted-foreground">Here is how they did it.</span>
        </h2>

        {/* biome-ignore lint/a11y/noStaticElementInteractions: hover only pauses autoplay */}
        <div
          className={cn(
            "mt-6 grid grid-cols-3 gap-2 rounded-[var(--radius-lg)] bg-card p-2 @2xl:mt-8 @2xl:gap-3 @2xl:p-3",
            paused && "chorus-paused",
          )}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {tile(0)}
          {tile(1)}
          {tile(2)}
          {tile(3)}

          <figure
            className="chorus-in relative z-10 order-last col-span-3 flex flex-col rounded-[var(--radius-md)] bg-white p-4 text-[#1C1B19] shadow-[0_18px_40px_-18px_rgba(28,27,25,0.35)] @2xl:order-none @2xl:col-span-1 @2xl:-mt-24 @2xl:-mx-6 @2xl:p-5 dark:bg-[#F4F2EE]"
            style={{ "--chorus-d": "640ms" } as CSSProperties}
          >
            <div key={i} className="chorus-fade flex flex-1 flex-col">
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <span
                  aria-hidden
                  className="size-3 rounded-[3px]"
                  style={{ background: TANGERINE }}
                />
                {p.company}
              </span>
              <blockquote className="mt-3 text-[15px] leading-snug">“{p.quote}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-2.5">
                <span
                  className="relative size-9 shrink-0 overflow-hidden rounded-full"
                  style={{ background: TANGERINE }}
                >
                  <Bust p={p} className="absolute inset-0 size-full" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block text-sm font-semibold">{p.name}</span>
                  <span className="block truncate text-xs text-[#5C5A54]">{p.role}</span>
                </span>
              </figcaption>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous story"
                onClick={() => go(-1)}
                className="drape-press grid size-8 place-items-center rounded-full border border-[#D6D3CC] transition-colors hover:bg-[#F0EEE9]"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Next story"
                onClick={() => go(1)}
                className="drape-press grid size-8 place-items-center rounded-full bg-[#1C1B19] text-white transition-colors hover:bg-[#3A3934]"
              >
                <ArrowRight className="size-4" />
              </button>
              <span className="ml-auto font-mono text-xs text-[#5C5A54]">
                {String(i + 1).padStart(2, "0")} / {String(PEOPLE.length).padStart(2, "0")}
              </span>
            </div>
            <span
              aria-hidden
              className="mt-3 block h-0.5 overflow-hidden rounded-full bg-[#E6E3DD]"
            >
              <span
                key={`bar-${i}-${paused}`}
                className="chorus-bar block h-full w-full"
                style={{ background: TANGERINE }}
              />
            </span>
          </figure>

          {tile(4)}
        </div>
      </div>
    </div>
  );
}
