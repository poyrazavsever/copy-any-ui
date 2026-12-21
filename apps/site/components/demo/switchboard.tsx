"use client";

import { ArrowRight, Check, Loader2, Plug } from "lucide-react";
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Switchboard: an integrations section. White page, book-serif headline, and a flat poster band:
 * a dotted cobalt field for sources and a dotted lilac field for destinations, two drawn tubes
 * facing a round hub, and a stream of square pixels running through it.
 */

const CSS = `
.switchboard-band { position: relative; height: 600px; overflow: hidden; }
.switchboard-field {
  position: absolute;
  background-image: radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1.3px);
  background-size: 7px 7px;
}
.switchboard-src { inset: 0 0 50% 0; background-color: #2F5BEA; }
.switchboard-dst { inset: 50% 0 0 0; background-color: #B07CFF; }
.switchboard-tiles { position: absolute; left: 0; right: 0; display: flex; justify-content: center; gap: 8px; z-index: 3; }
.switchboard-tiles-src { top: 16px; }
.switchboard-tiles-dst { bottom: 16px; }
.switchboard-tube { position: absolute; width: 160px; height: 123px; left: 50%; z-index: 1; }
.switchboard-tube-src { top: 150px; transform: translate(-50%, -50%) rotate(90deg); }
.switchboard-tube-dst { top: 450px; transform: translate(-50%, -50%) rotate(-90deg); }
.switchboard-tag { position: absolute; left: 50%; transform: translate(-50%, -50%); z-index: 2; }
.switchboard-tag-src { top: 150px; }
.switchboard-tag-dst { top: 450px; }
.switchboard-hub { position: absolute; left: 50%; top: 50%; width: 64px; height: 64px; transform: translate(-50%, -50%); z-index: 4; }
.switchboard-stream { position: absolute; left: 50%; width: 24px; height: 38px; margin-left: -12px; z-index: 2; --sb-len: 38px; }
.switchboard-stream-src { top: 230px; }
.switchboard-stream-dst { top: 332px; }
.switchboard-px {
  position: absolute; left: 50%; top: 0; width: 7px; height: 7px; margin-left: -3.5px; margin-top: -3.5px;
  animation: switchboard-flow-y 1400ms linear infinite;
  animation-delay: calc(var(--sb-i) * -175ms);
  transition: background-color 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes switchboard-flow-y {
  0% { transform: translate(var(--sb-lane), 0); opacity: 0; }
  15% { opacity: 1; }
  85% { opacity: 1; }
  100% { transform: translate(var(--sb-lane), var(--sb-len)); opacity: 0; }
}
@keyframes switchboard-flow-x {
  0% { transform: translate(0, var(--sb-lane)); opacity: 0; }
  15% { opacity: 1; }
  85% { opacity: 1; }
  100% { transform: translate(var(--sb-len), var(--sb-lane)); opacity: 0; }
}
.switchboard-fast .switchboard-px { animation-duration: 520ms; animation-delay: calc(var(--sb-i) * -65ms); }
.switchboard-off .switchboard-px { opacity: 0 !important; animation-play-state: paused; }

@container (min-width: 48rem) {
  .switchboard-band { height: 300px; }
  .switchboard-src { inset: 0 50% 0 0; }
  .switchboard-dst { inset: 0 0 0 50%; }
  .switchboard-tiles {
    top: 50%; bottom: auto; right: auto; left: auto; width: 102px;
    transform: translateY(-50%); flex-wrap: wrap; justify-content: flex-start; gap: 10px;
  }
  .switchboard-tiles > li:nth-child(even) { transform: translateY(28px); }
  .switchboard-tiles-src { left: 3.5%; }
  .switchboard-tiles-dst { right: 3.5%; flex-direction: row-reverse; }
  .switchboard-tube { width: 220px; height: 170px; top: 50%; }
  .switchboard-tube-src { left: auto; right: calc(50% + 84px); transform: translateY(-50%); }
  .switchboard-tube-dst { left: calc(50% + 84px); transform: translateY(-50%) scaleX(-1); }
  .switchboard-tag { top: 50%; }
  .switchboard-tag-src { left: calc(50% - 184px); }
  .switchboard-tag-dst { left: calc(50% + 184px); }
  .switchboard-hub { width: 72px; height: 72px; }
  .switchboard-stream { top: 50%; width: 50px; height: 24px; margin: -12px 0 0 0; --sb-len: 50px; }
  .switchboard-stream-src { left: calc(50% - 86px); }
  .switchboard-stream-dst { left: calc(50% + 36px); }
  .switchboard-px { left: 0; top: 50%; margin-left: -3.5px; animation-name: switchboard-flow-x; }
}

.switchboard-tile {
  transition: transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease;
}
.switchboard-tile:hover { transform: translateY(-3px); }
.switchboard-tile:active { transform: translateY(0) scale(0.94); }
.switchboard-badge { animation: switchboard-pop 280ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes switchboard-pop { from { transform: scale(0.3); opacity: 0; } }
.switchboard-ring { animation: switchboard-ring 900ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes switchboard-ring {
  from { transform: scale(1); opacity: 0.9; }
  to { transform: scale(2.1); opacity: 0; }
}
.switchboard-hubmark { transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.switchboard-fast .switchboard-hubmark { transform: rotate(90deg); }
.switchboard-swap { animation: switchboard-swap 280ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes switchboard-swap { from { transform: translateY(5px); opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .switchboard-px, .switchboard-badge, .switchboard-ring, .switchboard-swap { animation: none; }
  .switchboard-tile, .switchboard-hubmark, .switchboard-px { transition: none; }
  .switchboard-tile:hover { transform: none; }
}
`;

/* ---------------------------------------------------------------- glyphs */

type GlyphKind =
  "bars" | "drum" | "fold" | "dots" | "arch" | "silo" | "slice" | "grid" | "waves" | "inbox";

function Glyph({ kind, color }: { kind: GlyphKind; color: string }) {
  const c = { fill: color };
  const shapes: Record<GlyphKind, ReactNode> = {
    bars: (
      <>
        <rect x="4" y="11" width="4" height="9" rx="1" {...c} />
        <rect x="10" y="6" width="4" height="14" rx="1" {...c} />
        <rect x="16" y="3" width="4" height="17" rx="1" fill="#15161A" />
      </>
    ),
    drum: (
      <>
        <ellipse cx="12" cy="6" rx="8" ry="3" {...c} />
        <path d="M4 9.5c0 1.7 3.6 3 8 3s8-1.3 8-3V12c0 1.7-3.6 3-8 3s-8-1.3-8-3z" {...c} />
        <path d="M4 15.5c0 1.7 3.6 3 8 3s8-1.3 8-3V18c0 1.7-3.6 3-8 3s-8-1.3-8-3z" fill="#15161A" />
      </>
    ),
    fold: (
      <>
        <path d="M3 6h18v12H3z" {...c} />
        <path d="M3 6l9 7 9-7" fill="none" stroke="#FFFFFF" strokeWidth="2" />
      </>
    ),
    dots: (
      <>
        <circle cx="7" cy="7" r="3.2" {...c} />
        <circle cx="17" cy="7" r="3.2" fill="#15161A" />
        <circle cx="7" cy="17" r="3.2" fill="#15161A" />
        <circle cx="17" cy="17" r="3.2" {...c} />
      </>
    ),
    arch: (
      <>
        <path d="M3 13a9 9 0 0 1 18 0z" {...c} />
        <rect x="9" y="15" width="6" height="6" fill="#15161A" />
      </>
    ),
    silo: (
      <>
        <path d="M5 8a7 4 0 0 1 14 0v11H5z" {...c} />
        <path d="M5 13h14" stroke="#FFFFFF" strokeWidth="1.8" />
      </>
    ),
    slice: (
      <>
        <path d="M12 3a9 9 0 1 0 9 9h-9z" {...c} />
        <path d="M14 1.5a8.5 8.5 0 0 1 8.5 8.5H14z" fill="#15161A" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="1" {...c} />
        <rect x="13" y="3" width="8" height="8" rx="1" {...c} />
        <rect x="3" y="13" width="8" height="8" rx="1" {...c} />
        <rect x="13" y="13" width="8" height="8" rx="1" fill="#15161A" />
      </>
    ),
    waves: (
      <>
        <path
          d="M2 9c3-3 5-3 7 0s5 3 7 0 4-3 6 0"
          fill="none"
          stroke={color}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M2 16c3-3 5-3 7 0s5 3 7 0 4-3 6 0"
          fill="none"
          stroke="#15161A"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </>
    ),
    inbox: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" fill="#15161A" />
        <path d="M12 6v7m-4-3 4 4 4-4" fill="none" stroke={color} strokeWidth="2.2" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" className="size-[22px]" aria-hidden>
      {shapes[kind]}
    </svg>
  );
}

type App = {
  id: string;
  name: string;
  kind: string;
  glyph: GlyphKind;
  color: string;
  rows: number;
};

const SOURCES: App[] = [
  {
    id: "tally",
    name: "Tallybook",
    kind: "Accounting",
    glyph: "bars",
    color: "#2F5BEA",
    rows: 8420,
  },
  {
    id: "quarry",
    name: "Quarry DB",
    kind: "Postgres",
    glyph: "drum",
    color: "#0E9F8A",
    rows: 21360,
  },
  { id: "fern", name: "Fernmail", kind: "Email", glyph: "fold", color: "#FF7A1A", rows: 3912 },
  { id: "loom", name: "Loomdesk", kind: "Support", glyph: "dots", color: "#E0368C", rows: 6075 },
  { id: "harrow", name: "Harrow CRM", kind: "CRM", glyph: "arch", color: "#2C9E4B", rows: 12840 },
];

const DESTS: App[] = [
  { id: "silo", name: "Silo", kind: "Warehouse", glyph: "silo", color: "#6B3FD6", rows: 0 },
  {
    id: "lantern",
    name: "Lantern BI",
    kind: "Dashboards",
    glyph: "slice",
    color: "#E8A31B",
    rows: 0,
  },
  {
    id: "kiln",
    name: "Kiln Sheets",
    kind: "Spreadsheet",
    glyph: "grid",
    color: "#1F8F55",
    rows: 0,
  },
  { id: "drift", name: "Driftlake", kind: "Lake", glyph: "waves", color: "#2F80ED", rows: 0 },
  { id: "postwick", name: "Postwick", kind: "Webhooks", glyph: "inbox", color: "#D7F23A", rows: 0 },
];

/* ----------------------------------------------------------------- tubes */

function Tube({
  flange,
  ring,
  body,
  side,
}: {
  flange: string;
  ring: string;
  body: string;
  side: string;
}) {
  return (
    <svg viewBox="0 0 260 200" className="size-full" aria-hidden>
      <ellipse cx="58" cy="100" rx="48" ry="98" fill={flange} />
      <ellipse cx="66" cy="100" rx="33" ry="72" fill={ring} />
      <rect x="66" y="30" width="166" height="140" fill={body} />
      <rect x="66" y="46" width="166" height="10" fill={side} opacity="0.55" />
      <rect x="66" y="150" width="166" height="20" fill={ring} opacity="0.45" />
      <ellipse cx="232" cy="100" rx="25" ry="70" fill={body} />
      <ellipse cx="234" cy="100" rx="18" ry="58" fill="#0B0B12" />
    </svg>
  );
}

const LANES = [-9, 0, 9];

function Stream({
  side,
  color,
  className,
}: {
  side: "src" | "dst";
  color: string;
  className?: string;
}) {
  return (
    <div aria-hidden className={cn("switchboard-stream", `switchboard-stream-${side}`, className)}>
      {Array.from({ length: 9 }, (_, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed pixel slots
          key={i}
          className="switchboard-px"
          style={
            {
              "--sb-i": i,
              "--sb-lane": `${LANES[(i * 2) % 3]}px`,
              backgroundColor: i % 3 === 1 ? "#FFFFFF" : color,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

function Tile({
  app,
  on,
  side,
  onClick,
}: {
  app: App;
  on: boolean;
  side: "src" | "dst";
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={on}
        aria-label={`${app.name}, ${app.kind}${side === "src" ? ", source" : ", destination"}`}
        title={app.name}
        onClick={onClick}
        className={cn(
          "switchboard-tile relative grid size-[46px] place-items-center rounded-full bg-white outline-none focus-visible:ring-[3px] focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#15161A]",
          side === "src" && on
            ? "shadow-[0_0_0_2px_#15161A,0_0_0_6px_#D7F23A]"
            : "shadow-[0_0_0_1px_rgba(21,22,26,0.12)]",
          side === "dst" && !on && "opacity-60",
        )}
      >
        <Glyph kind={app.glyph} color={app.color} />
        {side === "dst" && on ? (
          <span className="switchboard-badge absolute -top-1 -right-1 grid size-[18px] place-items-center rounded-full border-[1.5px] border-[#15161A] bg-[#FF7A1A] text-[#15161A]">
            <Check className="size-2.5" strokeWidth={3.5} />
          </span>
        ) : null}
      </button>
    </li>
  );
}

/* ------------------------------------------------------------------ shell */

function useStill(ref: RefObject<HTMLElement | null>) {
  const [still, setStill] = useState(false);
  useEffect(() => {
    setStill(
      ref.current?.closest("[data-still]") != null ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }, [ref]);
  return still;
}

export function SwitchboardShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const still = useStill(root);
  const [source, setSource] = useState("tally");
  const [dests, setDests] = useState<string[]>(["silo", "lantern"]);
  const [phase, setPhase] = useState<"idle" | "busy" | "done">("idle");
  const [records, setRecords] = useState(0);
  const [pulse, setPulse] = useState(0);
  const raf = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      for (const t of timers.current) clearTimeout(t);
    },
    [],
  );

  const src = SOURCES.find((s) => s.id === source) ?? SOURCES[0];
  const active = DESTS.filter((d) => dests.includes(d.id));

  const toggleDest = (id: string) =>
    setDests((list) => (list.includes(id) ? list.filter((d) => d !== id) : [...list, id]));

  const run = () => {
    if (phase === "busy" || active.length === 0) return;
    setPhase("busy");
    setPulse((p) => p + 1);
    const target = src.rows * active.length;
    const from = records;
    const start = performance.now();
    const dur = still ? 0 : 1600;
    const step = (now: number) => {
      const t = dur === 0 ? 1 : Math.min(1, (now - start) / dur);
      const eased = 1 - (1 - t) ** 3;
      setRecords(Math.round(from + target * eased));
      if (t < 1) raf.current = requestAnimationFrame(step);
      else {
        setPhase("done");
        notify(
          `Synced ${target.toLocaleString("en-US")} records from ${src.name} to ${active.length} ${active.length === 1 ? "destination" : "destinations"}`,
        );
        timers.current.push(window.setTimeout(() => setPhase("idle"), 1400));
      }
    };
    raf.current = requestAnimationFrame(step);
  };

  const flowing = phase === "busy";

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="switchboard-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <header className="mx-auto max-w-[37rem] px-5 pt-9 pb-7 text-center @3xl:pt-10">
          <p
            className="drape-enter inline-flex h-6 items-center gap-1.5 rounded-full border bg-background px-2.5 font-mono text-[11px] font-medium tracking-[0.08em] uppercase"
            style={at(0)}
          >
            <Plug className="size-3 text-[#2F5BEA] dark:text-[#86A2FF]" strokeWidth={2.5} />
            Integrations
          </p>
          <h2
            className="drape-enter mt-4 font-heading text-[27px] leading-[1.16] text-balance font-normal tracking-[-0.01em] @xl:text-[33px] @3xl:text-[40px]"
            style={at(1)}
          >
            Route your data from any tool to every place it belongs
          </h2>
          <p
            className="drape-enter mx-auto mt-3 max-w-[30rem] text-[14px] leading-normal text-muted-foreground @xl:text-[15px]"
            style={at(2)}
          >
            Set up a pipeline before lunch.{" "}
            <span className="font-semibold text-foreground">140 maintained connectors</span> retry,
            map fields and check schemas, so nobody has to babysit a sync.
          </p>
        </header>

        <div
          className={cn("switchboard-band drape-enter", flowing && "switchboard-fast")}
          style={at(3)}
        >
          <div className="switchboard-field switchboard-src" />
          <div className="switchboard-field switchboard-dst" />

          <div className="switchboard-tube switchboard-tube-src">
            <Tube flange="#D7F23A" ring="#1E3FCF" body="#3A66F5" side="#7E9BFF" />
          </div>
          <div className="switchboard-tube switchboard-tube-dst">
            <Tube flange="#FF7A1A" ring="#7B45E0" body="#9A68FA" side="#D3B6FF" />
          </div>

          <span className="switchboard-tag switchboard-tag-src rounded-[4px] border-[1.5px] border-[#15161A] bg-[#D7F23A] px-2 py-[3px] font-mono text-[10.5px] font-medium tracking-[0.08em] text-[#15161A] uppercase">
            Sources
          </span>
          <span className="switchboard-tag switchboard-tag-dst rounded-[4px] border-[1.5px] border-[#15161A] bg-[#FF7A1A] px-2 py-[3px] font-mono text-[10.5px] font-medium tracking-[0.08em] text-[#15161A] uppercase">
            Destinations
          </span>

          <Stream side="src" color={src.color === "#2F5BEA" ? "#D7F23A" : src.color} />
          <Stream
            side="dst"
            color="#D9C2FF"
            className={active.length === 0 ? "switchboard-off" : undefined}
          />

          <div className="switchboard-hub grid place-items-center rounded-full bg-white shadow-[0_0_0_1.5px_#15161A]">
            {pulse > 0 ? (
              <span
                key={pulse}
                aria-hidden
                className="switchboard-ring absolute inset-0 rounded-full border-2 border-white"
              />
            ) : null}
            <svg viewBox="0 0 32 32" className="switchboard-hubmark size-8" aria-hidden>
              <rect x="4" y="4" width="14" height="14" rx="2" fill="#2F5BEA" />
              <rect x="14" y="14" width="14" height="14" rx="2" fill="#15161A" />
              <rect x="14" y="14" width="4" height="4" fill="#D7F23A" />
            </svg>
          </div>

          <ul aria-label="Sources" className="switchboard-tiles switchboard-tiles-src">
            {SOURCES.map((s) => (
              <Tile
                key={s.id}
                app={s}
                side="src"
                on={s.id === source}
                onClick={() => setSource(s.id)}
              />
            ))}
          </ul>
          <ul aria-label="Destinations" className="switchboard-tiles switchboard-tiles-dst">
            {DESTS.map((d) => (
              <Tile
                key={d.id}
                app={d}
                side="dst"
                on={dests.includes(d.id)}
                onClick={() => toggleDest(d.id)}
              />
            ))}
          </ul>
        </div>

        <div className="mx-auto flex max-w-[68rem] flex-col gap-4 px-5 py-5 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:px-8">
          <div className="drape-enter min-w-0" style={at(4)}>
            <p className="font-mono text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
              Route
            </p>
            <p key={`${source}-${dests.join()}`} className="switchboard-swap mt-1 text-[15px]">
              <span className="font-semibold">{src.name}</span>
              <ArrowRight className="mx-1.5 inline size-3.5 -translate-y-px text-muted-foreground" />
              {active.length ? (
                <span className="font-semibold">{active.map((d) => d.name).join(", ")}</span>
              ) : (
                <span className="text-muted-foreground">pick a destination</span>
              )}
              <span className="text-muted-foreground"> · every 15 min</span>
            </p>
          </div>
          <div className="drape-enter flex flex-wrap items-center gap-3" style={at(5)}>
            <p
              className="mr-1 font-mono text-[12px] text-muted-foreground tabular-nums"
              aria-live="polite"
            >
              <span className="text-foreground">{records.toLocaleString("en-US")}</span> records
              synced
            </p>
            <button
              type="button"
              onClick={() => notify("Opening the connector catalogue")}
              className="drape-press h-10 rounded-full border border-foreground/25 bg-background px-[18px] text-[14px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              All connectors
            </button>
            <button
              type="button"
              onClick={run}
              disabled={phase === "busy" || active.length === 0}
              className="drape-press inline-flex h-10 items-center gap-2 rounded-full bg-primary px-[18px] text-[14px] font-medium text-primary-foreground transition-opacity disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              <span key={phase} className="switchboard-swap inline-flex items-center gap-2">
                {phase === "busy" ? <Loader2 className="size-4 animate-spin" /> : null}
                {phase === "done" ? <Check className="size-4" /> : null}
                {phase === "busy" ? "Syncing" : phase === "done" ? "Synced" : "Run sync"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
