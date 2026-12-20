"use client";

import { ArrowRight } from "lucide-react";
import { type CSSProperties, type ReactNode, useContext, useState } from "react";
import { cn } from "@/lib/utils";
import { NotifyContext, type Page } from "./parts";

/*
 * Potluck: the hero of a tool where a whole team builds small apps together. A cream page set
 * inside a thick sunflower frame with one big rounded corner, a warm serif headline with round
 * little mascots sitting between the words, and chunky pills that press down like keys.
 */

const BLUE = "#3B6CF6";
const ORANGE = "#EE7547";

const CSS = `
.potluck-word {
  display: inline-block;
  animation: potluck-rise 720ms cubic-bezier(0.2, 0.9, 0.3, 1.25) both;
  animation-delay: var(--potluck-d);
}
@keyframes potluck-rise {
  from { opacity: 0; transform: translateY(0.55em) rotate(2deg); }
  to { opacity: 1; transform: none; }
}
.potluck-pop {
  display: inline-block;
  animation: potluck-pop 640ms cubic-bezier(0.3, 1.6, 0.5, 1) both;
  animation-delay: var(--potluck-d);
}
@keyframes potluck-pop {
  from { opacity: 0; transform: scale(0.2) rotate(-25deg); }
  to { opacity: 1; transform: none; }
}
.potluck-bob {
  display: inline-block;
  animation: potluck-bob 3.2s ease-in-out infinite;
  animation-delay: var(--potluck-b);
}
@keyframes potluck-bob {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-0.07em) rotate(-4deg); }
}
.potluck-hop { display: inline-block; }
.potluck-hop[data-hop="true"] { animation: potluck-hop 560ms cubic-bezier(0.3, 1.5, 0.5, 1); }
@keyframes potluck-hop {
  0% { transform: none; }
  30% { transform: translateY(-0.28em) scale(1.08, 0.94); }
  60% { transform: translateY(0) scale(1.12, 0.86); }
  100% { transform: none; }
}
.potluck-mascot { transition: transform 260ms cubic-bezier(0.3, 1.6, 0.5, 1); }
.potluck-mascot:hover { transform: scale(1.12) rotate(6deg); }
.potluck-eyes {
  transform-box: fill-box;
  transform-origin: center;
  animation: potluck-blink 4.6s infinite;
  animation-delay: var(--potluck-b);
}
@keyframes potluck-blink {
  0%, 90%, 96%, 100% { transform: scaleY(1); }
  93% { transform: scaleY(0.12); }
}
.potluck-press {
  box-shadow: 0 3px 0 0 #1B1A12;
  transition: transform 110ms ease-out, box-shadow 110ms ease-out, background-color 160ms;
}
.dark .potluck-press { box-shadow: 0 3px 0 0 #F4F1DE; }
.potluck-press:hover { transform: translateY(-1px); box-shadow: 0 4px 0 0 #1B1A12; }
.dark .potluck-press:hover { box-shadow: 0 4px 0 0 #F4F1DE; }
.potluck-press:active { transform: translateY(3px); box-shadow: 0 0 0 0 #1B1A12; }
.dark .potluck-press:active { box-shadow: 0 0 0 0 #F4F1DE; }
.potluck-tab { animation: potluck-tab 700ms cubic-bezier(0.3, 1.5, 0.5, 1) 900ms both; }
@keyframes potluck-tab {
  from { opacity: 0; transform: translateY(120%); }
  to { opacity: 1; transform: none; }
}
.potluck-fade { animation: potluck-fade 600ms ease-out both; animation-delay: var(--potluck-d); }
@keyframes potluck-fade {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .potluck-word, .potluck-pop, .potluck-bob, .potluck-hop, .potluck-eyes, .potluck-tab, .potluck-fade {
    animation: none !important;
  }
  .potluck-mascot, .potluck-press { transition: none; }
}
`;

/* ---------------------------------------------------------------- mascots */

type Kind = "dot" | "bean" | "mo";

function Eyes({
  x1,
  x2,
  y,
  r = 3.6,
  look = 1,
}: {
  x1: number;
  x2: number;
  y: number;
  r?: number;
  look?: number;
}) {
  return (
    <g className="potluck-eyes">
      <ellipse cx={x1} cy={y} rx={r * 0.85} ry={r} fill="#fff" />
      <ellipse cx={x2} cy={y} rx={r * 0.85} ry={r} fill="#fff" />
      <circle cx={x1 + look} cy={y + 0.8} r={r * 0.45} fill="#14130D" />
      <circle cx={x2 + look} cy={y + 0.8} r={r * 0.45} fill="#14130D" />
    </g>
  );
}

function Mascot({ kind }: { kind: Kind }) {
  if (kind === "dot")
    return (
      <svg viewBox="0 0 40 40" className="size-full" aria-hidden>
        <g fill={BLUE}>
          <circle cx="14" cy="15" r="9" />
          <circle cx="25" cy="12" r="9.5" />
          <circle cx="31" cy="21" r="8" />
          <circle cx="23" cy="28" r="9.5" />
          <circle cx="11" cy="25" r="8.5" />
          <circle cx="20" cy="20" r="10" />
        </g>
        <Eyes x1={17} x2={25} y={20} />
      </svg>
    );
  if (kind === "bean")
    return (
      <svg viewBox="0 0 40 40" className="size-full" aria-hidden>
        <path
          d="M17 8c-1-3 1-5 3-4M22 8c1-3 4-4 5-2M20 8c0-2 0-4-1-5"
          fill="none"
          stroke="#17150F"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="dark:stroke-[#F4F1DE]"
        />
        <circle
          cx="20"
          cy="23"
          r="14.5"
          fill="#17150F"
          stroke="#F4F1DE"
          strokeWidth="0"
          className="dark:[stroke-width:1.4]"
        />
        <g className="potluck-eyes">
          <circle cx="14.5" cy="22" r="4.6" fill="#fff" stroke="#fff" strokeWidth="1" />
          <circle cx="25.5" cy="22" r="4.6" fill="#fff" stroke="#fff" strokeWidth="1" />
          <circle cx="15.6" cy="22.6" r="2" fill="#14130D" />
          <circle cx="26.6" cy="22.6" r="2" fill="#14130D" />
        </g>
        <path d="M19 22h2" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        <path
          d="M17.5 30c1.5 1.2 3.5 1.2 5 0"
          fill="none"
          stroke="#fff"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  return (
    <svg viewBox="0 0 40 40" className="size-full" aria-hidden>
      <circle cx="20" cy="23" r="14" fill={ORANGE} />
      <path
        d="M7.5 19C8 9 14 5 20.5 5S33 9 32.5 19c-4-2-8.5-3-12.5-3s-8.5 1-12.5 3z"
        fill="#D2552A"
      />
      <circle cx="21" cy="5" r="2.6" fill="#D2552A" />
      <path d="M8 19c4-2 8-3 12.3-3s8.3 1 12.2 3" fill="none" stroke="#B84620" strokeWidth="1.4" />
      <Eyes x1={15.5} x2={23.5} y={25} r={3.2} look={-1} />
      <path
        d="M28 31c-1.4.9-2.6.9-3.6 0"
        fill="none"
        stroke="#7A2A10"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

const NAMES: Record<Kind, string> = { dot: "Dot", bean: "Bean", mo: "Mo" };

function InlineMascot({ kind, delay, bob }: { kind: Kind; delay: number; bob: number }) {
  const [hop, setHop] = useState(0);
  return (
    <span
      className="potluck-pop mx-[0.06em] align-[-0.12em]"
      style={{ "--potluck-d": `${delay}ms` } as CSSProperties}
    >
      <span className="potluck-bob" style={{ "--potluck-b": `${bob}ms` } as CSSProperties}>
        <button
          type="button"
          aria-label={`Say hi to ${NAMES[kind]}`}
          onClick={() => setHop((h) => h + 1)}
          className="potluck-mascot inline-block size-[0.86em] cursor-pointer align-middle"
        >
          <span
            key={hop}
            data-hop={hop > 0}
            className="potluck-hop size-full"
            style={{ "--potluck-b": `${bob}ms` } as CSSProperties}
          >
            <Mascot kind={kind} />
          </span>
        </button>
      </span>
    </span>
  );
}

/* ---------------------------------------------------------------- headline */

type Token = string | { m: Kind };
const HEADLINE: Token[] = [
  "Bring",
  "an",
  "idea.",
  { m: "dot" },
  "Build",
  "it",
  "together.",
  { m: "bean" },
  "Ship",
  "it",
  "by",
  { m: "mo" },
  "Friday.",
];

function Headline() {
  const out: ReactNode[] = [];
  HEADLINE.forEach((t, i) => {
    const d = 120 + i * 70;
    if (i > 0) out.push(" ");
    if (typeof t === "string")
      out.push(
        <span
          key={`${t}-${d}`}
          className="potluck-word"
          style={{ "--potluck-d": `${d}ms` } as CSSProperties}
        >
          {t}
        </span>,
      );
    else out.push(<InlineMascot key={t.m} kind={t.m} delay={d + 120} bob={i * 230} />);
  });
  return (
    <h1 className="font-heading text-[2.05rem] leading-[1.08] tracking-[-0.02em] text-foreground @xl:text-[3.3rem] @3xl:text-[4.3rem] @3xl:leading-[1.02]">
      {out}
    </h1>
  );
}

/* ---------------------------------------------------------------- section */

export function PotluckShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [started, setStarted] = useState(false);
  return (
    <div className="relative h-[38rem] overflow-hidden bg-[#FFE15A] pt-2.5 pr-2.5 pb-[4.5rem] pl-3.5 text-foreground @xl:pt-3 @xl:pr-3 @xl:pb-[5.25rem] @xl:pl-6">
      <style href="potluck-css" precedence="medium">
        {CSS}
      </style>

      <div className="relative flex h-full flex-col overflow-hidden rounded-[1rem] rounded-bl-[3.5rem] bg-background @xl:rounded-bl-[6rem]">
        <header className="flex items-center justify-between px-5 pt-4 @xl:px-8 @xl:pt-5">
          <span className="flex items-center gap-2 font-heading text-xl">
            <span className="size-7">
              <Mascot kind="dot" />
            </span>
            potluck
          </span>
          <nav className="hidden items-center gap-7 text-sm text-muted-foreground @2xl:flex">
            {["How it works", "Recipes", "Pricing", "Changelog"].map((l) => (
              <button key={l} type="button" className="transition-colors hover:text-foreground">
                {l}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => notify("Opening the sign-in page")}
            className="rounded-full px-3 py-1.5 text-sm font-medium transition-colors hover:bg-foreground/[0.06]"
          >
            Log in
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-5 text-center @xl:px-10">
          <div className="my-auto flex flex-col items-center py-5">
            <div className="max-w-[52rem]">
              <Headline />
            </div>
            <p
              className="potluck-fade mt-5 max-w-[34rem] text-[15px] leading-relaxed text-muted-foreground @xl:text-base"
              style={{ "--potluck-d": "1100ms" } as CSSProperties}
            >
              Describe a tool in plain words and get a working draft in minutes. Then your team
              comments, remixes and votes on what goes live.
            </p>
            <div
              className="potluck-fade mt-7 flex flex-wrap items-center justify-center gap-3"
              style={{ "--potluck-d": "1250ms" } as CSSProperties}
            >
              <button
                type="button"
                onClick={() => {
                  setStarted(true);
                  notify("Your first potluck is set: invite 5 teammates");
                }}
                className="potluck-press inline-flex h-11 items-center gap-2 rounded-full border-[1.5px] border-[#1B1A12] bg-[#FFE15A] px-5 text-sm font-semibold text-[#1B1A12] dark:border-[#F4F1DE]"
              >
                {started ? "Table's set" : "Start a potluck"}
                <ArrowRight
                  className={cn("size-4 transition-transform", started && "rotate-[-45deg]")}
                />
              </button>
              <button
                type="button"
                onClick={() => notify("Playing the 2-minute tour")}
                className="potluck-press inline-flex h-11 items-center rounded-full border-[1.5px] border-foreground bg-background px-5 text-sm font-semibold text-foreground"
              >
                Watch the tour
              </button>
            </div>
            <p
              className="potluck-fade mt-5 hidden font-mono text-xs text-muted-foreground @xl:block"
              style={{ "--potluck-d": "1400ms" } as CSSProperties}
            >
              Free for teams up to 6 · 12,480 apps shipped last month
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => notify("Scrolling to: how it works")}
        className="potluck-tab absolute bottom-3.5 left-8 rounded-full px-5 py-2 font-heading text-base text-[#2A1206] transition-transform hover:-translate-y-0.5 @xl:bottom-5 @xl:left-24 @xl:px-6 @xl:py-2.5 @xl:text-lg"
        style={{ background: ORANGE }}
      >
        How it works
      </button>
      <span className="absolute right-5 bottom-5 hidden font-mono text-xs text-[#3A3410] @xl:bottom-7 @2xl:block">
        01 / 04
      </span>
    </div>
  );
}
