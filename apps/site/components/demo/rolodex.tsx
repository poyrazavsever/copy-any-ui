"use client";

import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  Link2,
  Loader2,
  Lock,
  Mail,
  Network,
  NotebookPen,
  Users,
} from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Rolodex: the second step of a personal CRM's onboarding. Left, a serif heading and the
 * accounts to connect; right, a diagram of what connecting does. Connect the network and its
 * count ticks into the flow, a pulse runs down the ember line and new people slide in.
 */

const CSS = `
@keyframes rolodex-in {
  from { opacity: 0; transform: translateY(-10px); }
}
@keyframes rolodex-pulse {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -180; }
}
@keyframes rolodex-drop {
  0% { opacity: 0; transform: translateY(0); }
  15% { opacity: 1; }
  85% { opacity: 1; }
  100% { opacity: 0; transform: translateY(var(--rolodex-fall, 150px)); }
}
@keyframes rolodex-pop {
  0% { transform: scale(0.6); opacity: 0; }
  60% { transform: scale(1.12); opacity: 1; }
}
@keyframes rolodex-ring {
  0% { box-shadow: 0 0 0 0 rgba(232, 105, 47, 0.45); }
  100% { box-shadow: 0 0 0 10px rgba(232, 105, 47, 0); }
}
.rolodex-in { animation: rolodex-in 480ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.rolodex-pulse { animation: rolodex-pulse 1.4s linear infinite; }
.rolodex-drop { animation: rolodex-drop 900ms cubic-bezier(0.5, 0, 0.6, 1) 2 both; }
.rolodex-pop { animation: rolodex-pop 420ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.rolodex-ring { animation: rolodex-ring 900ms ease-out 2; }
@media (prefers-reduced-motion: reduce) {
  .rolodex-in, .rolodex-pulse, .rolodex-drop, .rolodex-pop, .rolodex-ring { animation: none; }
}
`;

type Person = { name: string; role: string; tag: string; tint: string };

const FROM_MAIL: Person[] = [
  { name: "Maya Chen", role: "Founder · Lumen Labs", tag: "Client", tint: "#F6D9C9" },
  { name: "Priya Raman", role: "Partner · Northfield", tag: "Prospect", tint: "#DCE5F4" },
  { name: "Daniel Kim", role: "Partner · Oakline Ventures", tag: "Investor", tint: "#E3EBD6" },
  { name: "Arun Mehta", role: "CFO · Tidewater Health", tag: "Client", tint: "#EEDFF0" },
];

const FROM_NETWORK: Person[] = [
  { name: "Sofia Alvarez", role: "Head of Design · Parcelwise", tag: "Intro", tint: "#F3E7C4" },
  { name: "Tom Okafor", role: "VP Sales · Brightmill", tag: "Prospect", tint: "#D6ECEA" },
];

const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .join("");

const fmt = (n: number) => n.toLocaleString("en-US");

/** Eases a number towards its target so counts tick instead of jumping. */
function useCount(target: number) {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const a = from.current;
    if (a === target) return;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 1000);
      const v = Math.round(a + (target - a) * (1 - (1 - k) ** 3));
      from.current = v;
      setValue(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return value;
}

const TAG_TONE: Record<string, string> = {
  Client: "bg-[#FBE3D6] text-[#93370D] dark:bg-[#3A2116] dark:text-[#F7B08E]",
  Prospect: "bg-foreground/[0.06] text-muted-foreground",
  Investor: "bg-foreground/[0.06] text-muted-foreground",
  Intro: "bg-[#E4EEF9] text-[#24507F] dark:bg-[#1B2838] dark:text-[#9FC3EA]",
};

function Glyph({ children, tone }: { children: React.ReactNode; tone: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid size-9 shrink-0 place-items-center rounded-[var(--radius-sm)]", tone)}
    >
      {children}
    </span>
  );
}

function SourcePill({
  icon,
  label,
  count,
  muted,
  live,
}: {
  icon: React.ReactNode;
  label: string;
  count?: string;
  muted?: boolean;
  live?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative z-10 flex items-center gap-2 rounded-[var(--radius-md)] border bg-card px-3 py-1.5 text-[13px] shadow-[0_1px_2px_rgba(28,26,23,0.05)]",
        muted && "border-dashed text-muted-foreground shadow-none",
        live && "rolodex-ring",
      )}
    >
      <span className="text-muted-foreground [&_svg]:size-3.5">{icon}</span>
      <span className="font-medium">{label}</span>
      {count ? (
        <span
          key={count}
          className="rolodex-pop rounded-[5px] bg-primary px-1.5 py-px font-mono text-[11px] text-primary-foreground tabular-nums"
        >
          {count}
        </span>
      ) : null}
    </div>
  );
}

function PersonRow({ p, enter }: { p: Person; enter?: number }) {
  return (
    <li
      className={cn(
        "flex items-center gap-3 border-t px-4 py-2.5 first:border-t-0",
        enter !== undefined && "rolodex-in",
      )}
      style={enter !== undefined ? { animationDelay: `${600 + enter * 260}ms` } : undefined}
    >
      <span
        aria-hidden
        className="grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-[#2B2620]"
        style={{ background: p.tint }}
      >
        {initials(p.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium">{p.name}</p>
        <p className="truncate text-[12px] text-muted-foreground">{p.role}</p>
      </div>
      <span
        className={cn(
          "shrink-0 rounded-[5px] px-2 py-0.5 text-[11px] font-medium",
          TAG_TONE[p.tag],
        )}
      >
        {p.tag}
      </span>
    </li>
  );
}

export function RolodexShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [network, setNetwork] = useState(false);
  const [busy, setBusy] = useState(false);
  const [flowing, setFlowing] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      for (const t of timers.current) clearTimeout(t);
    },
    [],
  );

  const contacts = useCount(network ? 1264 : 0);
  const found = useCount(network ? 1696 : 1284);

  const connect = () => {
    if (busy) return;
    if (network) {
      setNetwork(false);
      notify("Professional network disconnected");
      return;
    }
    setBusy(true);
    timers.current.push(
      window.setTimeout(() => {
        setBusy(false);
        setNetwork(true);
        setFlowing(true);
        notify("Network connected: 1,264 contacts found");
        timers.current.push(window.setTimeout(() => setFlowing(false), 2200));
      }, 850),
    );
  };

  const people = network ? [...FROM_NETWORK, ...FROM_MAIL] : FROM_MAIL;

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="rolodex-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto px-4 pt-4 pb-6 @xl:px-8 @3xl:overflow-hidden @3xl:pb-0">
        {/* Wordmark */}
        <div className="drape-enter mb-3 flex items-center justify-center gap-2" style={at(0)}>
          <span
            aria-hidden
            className="relative grid size-6 place-items-center rounded-full bg-primary"
          >
            <span className="absolute left-[5px] size-2.5 rounded-full border-[1.5px] border-primary-foreground" />
            <span className="absolute right-[5px] size-2.5 rounded-full border-[1.5px] border-primary-foreground" />
          </span>
          <span className="font-heading text-[22px] leading-none tracking-[-0.01em]">Hearth</span>
        </div>

        <div
          className="drape-enter mx-auto grid max-w-[60rem] overflow-hidden rounded-[var(--radius-lg)] border bg-card shadow-[0_1px_2px_rgba(28,26,23,0.05),0_12px_32px_rgba(28,26,23,0.06)] @3xl:h-[34rem] @3xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]"
          style={at(1)}
        >
          {/* Left: instructions */}
          <section className="flex flex-col p-5 @xl:p-6">
            <div className="flex items-center gap-3 text-muted-foreground">
              <button
                type="button"
                aria-label="Back to step 1"
                className="drape-press -ml-1 grid size-7 place-items-center rounded-[var(--radius-sm)] hover:bg-foreground/[0.05] hover:text-foreground"
              >
                <ArrowLeft className="size-4" />
              </button>
              <span aria-hidden className="flex gap-1">
                <span className="h-1 w-3 rounded-full bg-foreground/80" />
                <span className="h-1 w-3 rounded-full bg-primary" />
              </span>
              <span className="font-mono text-[12px]">Step 2 of 2</span>
            </div>

            <h2 className="mt-3 font-heading text-[28px] leading-[1.06] tracking-[-0.01em] @xl:text-[32px]">
              Bring your people
              <br />
              into Hearth
            </h2>
            <p className="mt-3 max-w-[46ch] text-[14px] leading-relaxed text-muted-foreground">
              Link your inbox and Hearth works out who you actually talk to, then maps them in about
              30 seconds. Add your network to bring in everyone else.
            </p>

            <ul className="mt-4 grid gap-2.5">
              <li className="flex items-start gap-3 rounded-[var(--radius-md)] border p-2.5">
                <Glyph tone="bg-[#FBE3D6] text-[#93370D] dark:bg-[#3A2116] dark:text-[#F7B08E]">
                  <Mail className="size-4" />
                </Glyph>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold">Mail &amp; calendar</p>
                  <p className="truncate font-mono text-[11px] text-muted-foreground">
                    maya@fernhouse.studio · read-only
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-[#E3F1E7] px-2 py-1 text-[11px] font-semibold text-[#1F6B3A] dark:bg-[#173222] dark:text-[#8FD6A8]">
                  <Check className="size-3" />
                  Connected
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-[var(--radius-md)] border p-2.5">
                <Glyph tone="bg-[#E4EEF9] text-[#24507F] dark:bg-[#1B2838] dark:text-[#9FC3EA]">
                  <Network className="size-4" />
                </Glyph>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold">
                    Professional network
                    <span className="rounded-[4px] border px-1.5 text-[11px] font-medium text-muted-foreground">
                      Optional
                    </span>
                  </p>
                  <p className="text-[12px] leading-snug text-muted-foreground">
                    Your contacts and the roles they hold.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={connect}
                  aria-pressed={network}
                  title={network ? "Disconnect" : undefined}
                  className={cn(
                    "drape-press inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 text-[12px] font-semibold transition-colors",
                    network
                      ? "bg-[#E3F1E7] text-[#1F6B3A] dark:bg-[#173222] dark:text-[#8FD6A8]"
                      : "border bg-card hover:border-foreground/30",
                  )}
                >
                  <span
                    key={`${busy}-${network}`}
                    className="drape-swap inline-flex items-center gap-1.5"
                  >
                    {busy ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : network ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Link2 className="size-3.5" />
                    )}
                    {busy ? "Linking" : network ? "Connected" : "Connect"}
                  </span>
                </button>
              </li>
            </ul>

            <div className="mt-3 flex gap-2.5 rounded-[var(--radius-md)] bg-foreground/[0.04] p-3">
              <Lock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-[12px] font-semibold">Private by default</p>
                <p className="text-[12px] leading-snug text-muted-foreground">
                  We read who you write to and when. Message bodies never leave your inbox.
                </p>
              </div>
            </div>

            <ActionButton
              toast={`Your map is ready: ${fmt(network ? 1696 : 1284)} people`}
              done="Map ready"
              className="mt-4 h-[38px] w-full rounded-[var(--radius-sm)] text-[13px] font-semibold"
            >
              Continue
            </ActionButton>
            <p className="mt-3 text-[12px] text-muted-foreground @3xl:mt-auto">
              You can add chat, notes and more sources later.
            </p>
          </section>

          {/* Right: the flow */}
          <section
            aria-label="What connecting does"
            className="flex flex-col items-center border-t bg-foreground/[0.025] px-4 py-6 @xl:px-8 @3xl:border-t-0 @3xl:border-l"
          >
            <div className="relative flex flex-col items-center gap-2">
              <span
                aria-hidden
                className="absolute top-3 bottom-0 left-1/2 w-px -translate-x-1/2 bg-[#E8692F]/50"
              />
              {flowing ? (
                <span
                  aria-hidden
                  className="rolodex-drop absolute top-[6.6rem] left-1/2 z-20 -ml-[3px] size-1.5 rounded-full bg-[#E8692F] [--rolodex-fall:44px]"
                />
              ) : null}
              <SourcePill icon={<Mail />} label="Emails" count="+3,418" />
              <SourcePill icon={<CalendarDays />} label="Calendar events" count="+212" />
              <SourcePill
                icon={<Network />}
                label="Network contacts"
                count={network ? `+${fmt(contacts)}` : undefined}
                muted={!network}
                live={flowing}
              />
              <SourcePill icon={<NotebookPen />} label="Meeting notes · later" muted />
              <span className="relative z-10 mt-1 grid size-6 place-items-center rounded-full border border-[#E8692F] bg-card text-[#C4501C] dark:text-[#F07A45]">
                <ChevronDown className="size-3.5" />
              </span>
            </div>

            <svg
              aria-hidden
              viewBox="0 0 400 34"
              preserveAspectRatio="none"
              className="h-[34px] w-full max-w-[26rem] text-[#E8692F]"
            >
              <path
                d="M200 0 V14 M50 34 V14 H350 V34 M150 14 V34 M250 14 V34"
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.7}
                strokeWidth={1.25}
                vectorEffect="non-scaling-stroke"
              />
              {flowing ? (
                <path
                  className="rolodex-pulse"
                  d="M200 0 V14 H50 V34 M200 14 H350 V34 M200 14 H150 V34 M200 14 H250 V34"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeDasharray="14 166"
                  vectorEffect="non-scaling-stroke"
                />
              ) : null}
            </svg>

            <div className="w-full max-w-[26rem] overflow-hidden rounded-[var(--radius-md)] border bg-card">
              <div className="flex items-center gap-2 border-b px-4 py-2.5">
                <Users className="size-3.5 text-muted-foreground" />
                <span className="text-[13px] font-semibold">Your people</span>
                <span className="ml-auto font-mono text-[11px] text-muted-foreground tabular-nums">
                  {fmt(found)} found
                </span>
              </div>
              <ul className="max-h-[13.5rem] overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
                {people.map((p) => {
                  const fresh = FROM_NETWORK.indexOf(p);
                  return <PersonRow key={p.name} p={p} enter={fresh >= 0 ? fresh : undefined} />;
                })}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
