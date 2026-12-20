"use client";

import {
  CalendarDays,
  FileText,
  GitMerge,
  Inbox,
  LayoutList,
  type LucideIcon,
  Mail,
  MessageCircle,
  MessageCircleQuestion,
  Mic,
  Phone,
  Send,
  Users,
  Video,
} from "lucide-react";
import { type CSSProperties, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Marginalia: a pre-launch hero on grain-textured near-black. A small wordmark, a mono eyebrow,
 * a book serif headline with one ember word, and a waitlist field with a white pill inside it.
 * Round source nodes hang off both sides, wired to the headline by hairlines that draw in and
 * carry small orange pulses toward the text. Three step cards close the section.
 */

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const CSS = `
.marginalia-grain { background-image: ${GRAIN}; background-size: 160px 160px; opacity: 0.09; mix-blend-mode: multiply; filter: invert(1); }
.dark .marginalia-grain { opacity: 0.11; mix-blend-mode: screen; filter: none; }
.marginalia-vignette { background: radial-gradient(ellipse 70% 60% at 50% 38%, transparent 35%, rgba(90, 60, 30, 0.09) 100%); }
.dark .marginalia-vignette { background: radial-gradient(ellipse 70% 60% at 50% 38%, transparent 30%, rgba(0, 0, 0, 0.6) 100%); }
.marginalia-dots {
  background-image: radial-gradient(currentColor 0.8px, transparent 1.1px);
  background-size: 7px 7px;
  -webkit-mask-image: linear-gradient(to top, black 10%, transparent 90%);
  mask-image: linear-gradient(to top, black 10%, transparent 90%);
}
.marginalia-wire { stroke-dasharray: 100; stroke-dashoffset: 0; transition: stroke 260ms ease, opacity 260ms ease; animation: marginalia-draw 1500ms cubic-bezier(0.45, 0, 0.2, 1) both; animation-delay: calc(var(--marginalia-i) * 90ms + 300ms); }
@keyframes marginalia-draw { from { stroke-dashoffset: 100; } }
.marginalia-pulse { stroke-dasharray: 5 200; stroke-dashoffset: 6; animation: marginalia-travel 4200ms cubic-bezier(0.5, 0, 0.3, 1) infinite; animation-delay: calc(var(--marginalia-i) * 640ms + 1800ms); }
@keyframes marginalia-travel { 0% { stroke-dashoffset: 6; } 55%, 100% { stroke-dashoffset: -101; } }
.marginalia-node { animation: marginalia-pop 700ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--marginalia-i) * 90ms + 150ms); }
@keyframes marginalia-pop { from { opacity: 0; transform: scale(0.6); } }
.marginalia-drift { animation: marginalia-drift var(--marginalia-d, 7s) ease-in-out infinite alternate; }
@keyframes marginalia-drift { to { transform: translate(var(--marginalia-dx, 2px), var(--marginalia-dy, -3px)); } }
.marginalia-rise { animation: marginalia-rise 1000ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--drape-index, 0) * 120ms); }
@keyframes marginalia-rise { from { opacity: 0; transform: translateY(12px); filter: blur(6px); } }
.marginalia-tip { opacity: 0; transform: translate(-50%, 4px); transition: opacity 200ms ease, transform 260ms cubic-bezier(0.22, 1, 0.36, 1); }
.marginalia-hit:hover .marginalia-tip, .marginalia-hit:focus-visible .marginalia-tip { opacity: 1; transform: translate(-50%, 0); }
@media (prefers-reduced-motion: reduce) {
  .marginalia-wire, .marginalia-pulse, .marginalia-node, .marginalia-drift, .marginalia-rise { animation: none; }
}
`;

type Source = {
  icon: LucideIcon;
  label: string;
  x: number;
  y: number;
  ex: number;
  ey: number;
  small?: boolean;
};

/* Node centre (x, y) and wire end (ex, ey), in percent of the hero box. */
const SOURCES: Source[] = [
  { icon: Mail, label: "Mail", x: 8, y: 14, ex: 25, ey: 31 },
  { icon: CalendarDays, label: "Calendar", x: 18, y: 25, ex: 26, ey: 35, small: true },
  { icon: Users, label: "Contacts", x: 12, y: 44, ex: 27, ey: 47 },
  { icon: MessageCircle, label: "Chat", x: 17, y: 61, ex: 28, ey: 54, small: true },
  { icon: Send, label: "Messenger", x: 7, y: 76, ex: 28, ey: 60 },
  { icon: Video, label: "Video calls", x: 91, y: 17, ex: 75, ey: 31 },
  { icon: FileText, label: "Docs", x: 82, y: 25, ex: 74, ey: 35, small: true },
  { icon: Mic, label: "Call notes", x: 86, y: 47, ex: 73, ey: 47 },
  { icon: Inbox, label: "Shared inbox", x: 80, y: 63, ex: 72, ey: 54, small: true },
  { icon: Phone, label: "Phone", x: 91, y: 77, ex: 72, ey: 60 },
];

const r2 = (v: number) => Math.round(v * 100) / 100;

function wire(s: Source) {
  const mx = r2(s.x + (s.ex - s.x) * 0.55);
  return `M ${s.x} ${s.y} L ${mx} ${s.ey} L ${s.ex} ${s.ey}`;
}

const STEPS = [
  {
    icon: GitMerge,
    title: "Connect",
    text: "Point Quire at your mailbox and calendar. It reads two years back and sorts every thread by person.",
  },
  {
    icon: MessageCircleQuestion,
    title: "Ask",
    text: "Who went quiet after the March proposal? What did we promise Halden? Answers come with the email.",
  },
  {
    icon: LayoutList,
    title: "Manage",
    text: "Open promises and next steps line up on their own, with a nudge when one is about to slip.",
  },
];

function Network() {
  const [hot, setHot] = useState<number | null>(null);
  return (
    <div aria-hidden className="absolute inset-0 hidden @3xl:block">
      <svg
        aria-hidden
        className="absolute inset-0 size-full overflow-visible"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {SOURCES.map((s, i) => (
          <g key={s.label} style={{ "--marginalia-i": i } as CSSProperties}>
            <path
              d={wire(s)}
              pathLength={100}
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeWidth={1}
              className={cn(
                "marginalia-wire",
                hot === i
                  ? "stroke-[#B4532A] dark:stroke-[#E2895A]"
                  : "stroke-foreground/25 dark:stroke-foreground/20",
              )}
            />
            <path
              d={wire(s)}
              pathLength={100}
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeWidth={1.6}
              strokeLinecap="round"
              className="marginalia-pulse stroke-[#B4532A] dark:stroke-[#E2895A]"
            />
          </g>
        ))}
      </svg>
      {SOURCES.map((s, i) => {
        const Icon = s.icon;
        return (
          <div
            key={s.label}
            className="absolute"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <div className="marginalia-node" style={{ "--marginalia-i": i } as CSSProperties}>
              <div
                className="marginalia-drift"
                style={
                  {
                    "--marginalia-d": `${6 + (i % 4)}s`,
                    "--marginalia-dx": `${i % 2 ? 3 : -2}px`,
                    "--marginalia-dy": `${i % 3 ? -3 : 2}px`,
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseEnter={() => setHot(i)}
                  onMouseLeave={() => setHot(null)}
                  className={cn(
                    "marginalia-hit relative grid place-items-center rounded-full border bg-card text-foreground/80 transition-colors hover:text-[#B4532A] dark:hover:text-[#E2895A]",
                    s.small ? "size-7" : "size-9",
                    hot === i && "border-[#B4532A]/60 dark:border-[#E2895A]/60",
                  )}
                >
                  <Icon className={s.small ? "size-3.5" : "size-4"} strokeWidth={1.6} />
                  <span className="marginalia-tip pointer-events-none absolute top-full left-1/2 mt-1.5 rounded-[var(--radius-sm)] border bg-background px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-foreground">
                    {s.label}
                  </span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MarginaliaShell(_props: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="marginalia-css" precedence="medium">
        {CSS}
      </style>

      <div aria-hidden className="marginalia-vignette pointer-events-none absolute inset-0" />
      <div
        aria-hidden
        className="marginalia-dots pointer-events-none absolute inset-x-0 bottom-0 h-1/2 text-foreground/[0.14] dark:text-foreground/[0.1]"
      />
      <div aria-hidden className="marginalia-grain pointer-events-none absolute inset-0" />

      <div className="relative flex h-full flex-col overflow-x-hidden overflow-y-auto">
        <header className="flex shrink-0 items-center justify-between px-5 py-4 @3xl:px-8">
          <span className="font-heading text-[22px] leading-none tracking-[-0.02em]">
            Quire
            <sup className="ml-0.5 font-mono text-[11px] text-muted-foreground">®</sup>
          </span>
          <nav className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] uppercase">
            <button
              type="button"
              className="h-8 rounded-[var(--radius-sm)] px-2.5 text-foreground/85 transition-colors hover:text-foreground"
            >
              Sign in
            </button>
            <button
              type="button"
              className="drape-press h-8 rounded-[var(--radius-sm)] border bg-card px-3 text-foreground transition-colors hover:bg-muted"
            >
              Get started
            </button>
          </nav>
        </header>

        <section className="relative flex min-h-[20rem] flex-1 flex-col items-center justify-center px-5 py-6 text-center">
          <Network />

          <div aria-hidden className="mb-5 flex items-center gap-2 @3xl:hidden">
            {SOURCES.slice(0, 6).map((s, i) => {
              const Icon = s.icon;
              return (
                <span
                  key={s.label}
                  className="marginalia-node grid size-8 place-items-center rounded-full border bg-card text-foreground/80"
                  style={{ "--marginalia-i": i } as CSSProperties}
                >
                  <Icon className="size-3.5" strokeWidth={1.6} />
                </span>
              );
            })}
          </div>

          <div className="relative flex flex-col items-center">
            <p
              className="marginalia-rise max-w-[17rem] font-mono text-[11px] leading-snug tracking-[0.1em] text-muted-foreground uppercase @3xl:max-w-none"
              style={at(0)}
            >
              Relationship memory for studios &amp; small firms
            </p>
            <h1
              className="marginalia-rise mt-3 font-heading text-[2.35rem] leading-[1.02] tracking-[-0.025em] @xl:text-5xl @3xl:text-[min(5.2cqw,3.4rem)]"
              style={at(1)}
            >
              Every thread, <em className="text-[#A8481F] not-italic dark:text-[#E2895A]">kept</em>.
            </h1>
            <p
              className="marginalia-rise mt-4 max-w-[22rem] text-sm leading-relaxed text-muted-foreground @3xl:max-w-[min(42cqw,27rem)]"
              style={at(2)}
            >
              Quire reads your mail, calendar and call notes and keeps one running record of every
              client: what was promised, who owes a reply, when you last spoke. Ask it anything; it
              answers with the source.
            </p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="marginalia-rise mt-6 flex w-full max-w-[22rem] items-center gap-1.5 rounded-[var(--radius-md)] border bg-card p-1 pl-3 @3xl:max-w-[min(42cqw,25rem)]"
              style={at(3)}
            >
              <input
                type="email"
                required
                placeholder="you@studio.com"
                aria-label="Email address"
                className="h-8 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <ActionButton
                size="sm"
                done="On the list"
                toast="You're on the list. We open 40 seats every Monday."
                className="h-8 shrink-0 rounded-[var(--radius-sm)] px-3 font-mono text-[11px] tracking-[0.06em] uppercase"
              >
                Join the waitlist
              </ActionButton>
            </form>
            <p
              className="marginalia-rise mt-3 font-mono text-[11px] tracking-[0.04em] text-muted-foreground"
              style={at(4)}
            >
              Free for 14 days on Solo · $12/mo after
            </p>
          </div>
        </section>

        <section className="relative grid shrink-0 gap-3 px-5 pb-5 @3xl:grid-cols-3 @3xl:px-8 @3xl:pb-7">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <article
                key={s.title}
                className="marginalia-rise rounded-[var(--radius-lg)] border bg-card/80 p-4 text-left backdrop-blur-[2px] transition-colors hover:border-foreground/25"
                style={at(5 + i)}
              >
                <Icon className="size-5 text-foreground/85" strokeWidth={1.5} />
                <p className="mt-4 font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
                  Step {i + 1}
                </p>
                <h2 className="mt-1 font-heading text-xl leading-tight">{s.title}</h2>
                <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">{s.text}</p>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
