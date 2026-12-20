"use client";

import { Check, ChevronsUpDown, CircleHelp, Maximize2, Settings } from "lucide-react";
import { useContext, useId, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, NotifyContext, type Page } from "./parts";

/*
 * Fernleaf: the settings window of a notes app, floating over a bed of ferns. A plain desktop
 * window in front, layered greens behind; the window springs open and the fronds sway.
 */

const CSS = `
.fernleaf-sway {
  transform-box: view-box;
  transform-origin: 0 0;
  animation: fernleaf-sway 9s ease-in-out infinite alternate;
}
.fernleaf-open {
  animation: fernleaf-open 0.5s cubic-bezier(0.34, 1.4, 0.5, 1) both;
}
.fernleaf-close {
  animation: fernleaf-close 0.22s cubic-bezier(0.4, 0, 1, 1) both;
}
.fernleaf-fade {
  animation: fernleaf-fade 0.35s ease-out both;
}
@keyframes fernleaf-sway {
  from { transform: rotate(-1.6deg); }
  to { transform: rotate(1.8deg); }
}
@keyframes fernleaf-open {
  from { opacity: 0; transform: scale(0.9) translateY(8px); }
}
@keyframes fernleaf-close {
  to { opacity: 0; transform: scale(0.92) translateY(10px); }
}
@keyframes fernleaf-fade {
  from { opacity: 0; transform: translateX(-4px); }
}
@media (prefers-reduced-motion: reduce) {
  .fernleaf-sway, .fernleaf-open, .fernleaf-close, .fernleaf-fade { animation: none; }
}
`;

/* -------------------------------------------------------------- ferns */

const r = (v: number) => Math.round(v * 100) / 100;

/** One frond in local space: the stem runs up from (0,0); pinnae alternate along it. */
function frond(len: number, leaf: number, bend: number, count: number) {
  const stem: string[] = [];
  const leaves: string[] = [];
  const at = (t: number) => ({ x: bend * t * t * len, y: -t * len });
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const q = at(i / steps);
    stem.push(`${i === 0 ? "M" : "L"}${r(q.x)} ${r(q.y)}`);
  }
  for (let i = 0; i < count; i++) {
    for (const side of [-1, 1]) {
      const t = 0.08 + (0.9 * (i + (side > 0 ? 0.5 : 0))) / count;
      if (t > 0.97) continue;
      const base = at(t);
      const dir = Math.atan2(-len, 2 * bend * t * len); // stem tangent
      const a = dir + side * (1.05 - t * 0.35);
      const L = leaf * (1 - t) ** 0.7 * Math.min(1, t / 0.14 + 0.35);
      const tip = { x: base.x + Math.cos(a) * L, y: base.y + Math.sin(a) * L };
      const mid = { x: (base.x + tip.x) / 2, y: (base.y + tip.y) / 2 };
      const w = L * 0.14;
      const nx = -Math.sin(a) * w;
      const ny = Math.cos(a) * w;
      leaves.push(
        `M${r(base.x)} ${r(base.y)}Q${r(mid.x + nx)} ${r(mid.y + ny)} ${r(tip.x)} ${r(tip.y)}Q${r(mid.x - nx)} ${r(mid.y - ny)} ${r(base.x)} ${r(base.y)}Z`,
      );
    }
  }
  return { stem: stem.join(""), leaves: leaves.join("") };
}

type Frond = {
  x: number;
  y: number;
  rot: number;
  len: number;
  leaf: number;
  bend: number;
  n: number;
  color: string;
  dur: number;
};

const BACK = "#21472A";
const MID = "#2F663A";
const FRONT = "#4A8C47";
const LIGHT = "#74AE5E";

const FRONDS: Frond[] = [
  { x: 60, y: 640, rot: 18, len: 560, leaf: 120, bend: 0.12, n: 26, color: BACK, dur: 11 },
  { x: 940, y: 650, rot: -22, len: 600, leaf: 130, bend: -0.1, n: 26, color: BACK, dur: 12 },
  { x: 500, y: 700, rot: -4, len: 520, leaf: 140, bend: 0.08, n: 24, color: BACK, dur: 10 },
  { x: -40, y: 260, rot: 70, len: 520, leaf: 110, bend: 0.1, n: 24, color: MID, dur: 9 },
  { x: 1040, y: 220, rot: -78, len: 540, leaf: 110, bend: -0.12, n: 24, color: MID, dur: 10 },
  { x: 300, y: -40, rot: 160, len: 420, leaf: 100, bend: 0.1, n: 20, color: MID, dur: 8 },
  { x: 760, y: -50, rot: -165, len: 440, leaf: 100, bend: -0.1, n: 20, color: MID, dur: 9 },
  { x: 180, y: 660, rot: 34, len: 470, leaf: 105, bend: 0.14, n: 22, color: FRONT, dur: 8 },
  { x: 860, y: 660, rot: -38, len: 480, leaf: 105, bend: -0.14, n: 22, color: FRONT, dur: 9 },
  { x: -30, y: 520, rot: 52, len: 380, leaf: 90, bend: 0.1, n: 20, color: LIGHT, dur: 7 },
  { x: 1030, y: 470, rot: -58, len: 390, leaf: 90, bend: -0.1, n: 20, color: LIGHT, dur: 8 },
  { x: 620, y: 660, rot: 10, len: 300, leaf: 75, bend: 0.12, n: 18, color: LIGHT, dur: 7 },
];

const GEOMETRY = FRONDS.map((f) => frond(f.len, f.leaf, f.bend, f.n));

function Ferns() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1000 608"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
    >
      <rect width={1000} height={608} fill="#132416" />
      {FRONDS.map((f, i) => (
        <g key={`${f.x}:${f.y}`} transform={`translate(${f.x} ${f.y}) rotate(${f.rot})`}>
          <g
            className="fernleaf-sway"
            style={{ animationDuration: `${f.dur}s`, animationDelay: `${-i * 1.3}s` }}
          >
            <path d={GEOMETRY[i].leaves} fill={f.color} />
            <path
              d={GEOMETRY[i].stem}
              fill="none"
              stroke={f.color}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------- window */

const ICONS = [
  { key: "paper", label: "Paper", tile: "#F3EEE4", page: "#D9574A", line: "#F3EEE4" },
  { key: "coral", label: "Coral", tile: "#D9574A", page: "#FFFFFF", line: "#D9574A" },
  { key: "night", label: "Night", tile: "#1D2620", page: "#7FC27A", line: "#1D2620" },
] as const;

function AppIcon({ icon, size = 44 }: { icon: (typeof ICONS)[number]; size?: number }) {
  return (
    <svg viewBox="0 0 44 44" width={size} height={size} aria-hidden>
      <rect x={1} y={1} width={42} height={42} rx={10} fill={icon.tile} />
      <rect x={1.5} y={1.5} width={41} height={41} rx={9.5} fill="none" stroke="rgba(0,0,0,0.12)" />
      <path d="M13 10h13l7 7v17H13z" fill={icon.page} />
      <path d="M26 10v7h7" fill="none" stroke={icon.line} strokeWidth={1.6} />
      <path d="M17 23h12M17 28h8" stroke={icon.line} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

function Box({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: string;
}) {
  return (
    <label className="group flex cursor-pointer items-center gap-2.5 py-0.5 text-[14px]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "grid size-4 shrink-0 place-items-center rounded-[4px] border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50",
          checked
            ? "border-transparent bg-primary text-primary-foreground"
            : "border-foreground/25 bg-background group-hover:border-foreground/45",
        )}
      >
        {checked ? <Check className="size-3" strokeWidth={3} /> : null}
      </span>
      {children}
    </label>
  );
}

const NOTEBOOKS = [
  { name: "Field notes", edited: 1, created: 2 },
  { name: "Reading list", edited: 3, created: 1 },
  { name: "Recipes", edited: 2, created: 4 },
  { name: "Trip to Porto", edited: 4, created: 3 },
];

const SORTS = {
  alpha: "alphabetically",
  edited: "by last edit",
  created: "by date created",
} as const;
type Sort = keyof typeof SORTS;

function Rows() {
  const notify = useContext(NotifyContext);
  const selectId = useId();
  const [icon, setIcon] = useState<(typeof ICONS)[number]["key"]>("coral");
  const [opts, setOpts] = useState({ links: true, toolbar: false, counts: true });
  const [plus, setPlus] = useState(false);
  const [sort, setSort] = useState<Sort>("alpha");
  const [synced, setSynced] = useState(true);

  const ordered = [...NOTEBOOKS].sort((a, b) =>
    sort === "alpha" ? a.name.localeCompare(b.name) : a[sort] - b[sort],
  );

  const ROW =
    "grid gap-2 border-b border-foreground/[0.08] py-4 last:border-b-0 @lg:grid-cols-[7.5rem_1fr] @lg:items-center @lg:gap-4";
  const LABEL = "text-[14px] font-semibold";

  return (
    <div className="px-5 @lg:px-7">
      <div className={ROW}>
        <span className={LABEL}>App icon</span>
        <div className="flex gap-3">
          {ICONS.map((ic) => (
            <button
              key={ic.key}
              type="button"
              aria-pressed={icon === ic.key}
              aria-label={`${ic.label} icon`}
              onClick={() => {
                setIcon(ic.key);
                notify(`Dock icon set to ${ic.label}`);
              }}
              className={cn(
                "drape-press rounded-[13px] p-[3px] ring-2 transition-shadow",
                icon === ic.key ? "ring-primary" : "ring-transparent hover:ring-foreground/15",
              )}
            >
              <AppIcon icon={ic} />
            </button>
          ))}
        </div>
      </div>

      <div className={ROW}>
        <span className={LABEL}>General</span>
        <div className="grid justify-items-start gap-1.5">
          <Box checked={opts.links} onChange={(v) => setOpts((o) => ({ ...o, links: v }))}>
            Open links in your browser
          </Box>
          <Box checked={opts.toolbar} onChange={(v) => setOpts((o) => ({ ...o, toolbar: v }))}>
            Show the formatting bar
          </Box>
          <Box checked={opts.counts} onChange={(v) => setOpts((o) => ({ ...o, counts: v }))}>
            Note counts in the sidebar
          </Box>
        </div>
      </div>

      <div className={ROW}>
        <span className={LABEL}>Billing</span>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
          <span className="flex items-center gap-1.5">
            {plus ? "Margin Plus trial, 14 days left" : "Get more out of Margin"}
            <span className="rounded-[4px] border border-foreground/40 px-1 text-[12px] leading-[1.3]">
              Plus
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              setPlus((p) => !p);
              notify(plus ? "Back on the free plan" : "Plus trial started");
            }}
            className="drape-press font-medium text-[#B8402F] hover:underline dark:text-[#F0907F]"
          >
            {plus ? "Manage" : "Upgrade"}
          </button>
        </div>
      </div>

      <div className={ROW}>
        <span className={LABEL}>Notebooks</span>
        <div className="grid gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-[14px]">
            <label htmlFor={selectId}>Sort notebooks</label>
            <span className="relative">
              <select
                id={selectId}
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="h-8 appearance-none rounded-[7px] bg-foreground/[0.07] py-0 pr-8 pl-3 text-[14px] outline-none hover:bg-foreground/[0.1] focus-visible:ring-2 focus-visible:ring-primary"
              >
                {(Object.keys(SORTS) as Sort[]).map((k) => (
                  <option key={k} value={k}>
                    {SORTS[k]}
                  </option>
                ))}
              </select>
              <ChevronsUpDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2" />
            </span>
          </div>
          <p key={sort} className="fernleaf-fade font-mono text-[12px] text-muted-foreground">
            {ordered.map((n) => n.name).join("  ·  ")}
          </p>
          <button
            type="button"
            onClick={() => notify("2 notebooks hidden from the sidebar")}
            className="drape-press h-8 justify-self-start rounded-[7px] bg-foreground/[0.07] px-3 text-[14px] hover:bg-foreground/[0.1]"
          >
            Hide notebooks…
          </button>
        </div>
      </div>

      <div className={ROW}>
        <span className={LABEL}>Sync</span>
        <div className="flex flex-wrap items-center gap-2.5 text-[14px]">
          <button
            type="button"
            role="switch"
            aria-checked={synced}
            onClick={() => {
              setSynced((s) => !s);
              notify(synced ? "Sync paused on this Mac" : "Sync resumed");
            }}
            className="drape-press inline-flex h-8 items-center gap-2 rounded-[7px] bg-foreground/[0.07] px-3 hover:bg-foreground/[0.1]"
          >
            <span
              className={cn(
                "size-2 rounded-full transition-colors duration-300",
                synced ? "bg-[#2FB457]" : "bg-foreground/30",
              )}
            />
            {synced ? "Connected" : "Paused"}
          </button>
          <span
            title="Notes sync through your own cloud drive. Margin never sees them."
            className="text-muted-foreground"
          >
            <CircleHelp className="size-4" />
          </span>
          <span className="w-full text-[12px] text-muted-foreground">
            {synced
              ? "Last synced 2 minutes ago · 1,284 notes"
              : "Changes stay on this Mac for now"}
          </span>
        </div>
      </div>

      <div className={ROW}>
        <span className={LABEL}>Backup</span>
        <div className="grid gap-1.5">
          <div className="flex flex-wrap gap-2">
            <ActionButton
              variant="secondary"
              size="sm"
              toast="Exported 1,284 notes to Margin Backup"
              done="Exported"
              className="h-8 rounded-[7px] text-[14px] font-normal"
            >
              Export…
            </ActionButton>
            <button
              type="button"
              onClick={() => notify("Pick a Margin or Markdown folder")}
              className="drape-press h-8 rounded-[7px] px-3 text-[14px] hover:bg-foreground/[0.07]"
            >
              Import…
            </button>
          </div>
          <p className="text-[12px] text-muted-foreground">
            Export writes the whole library into a folder you choose, as plain Markdown.
          </p>
        </div>
      </div>
    </div>
  );
}

export function FernleafShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [state, setState] = useState<"open" | "closing" | "closed">("open");
  const [wide, setWide] = useState(false);
  const [round, setRound] = useState(0);

  const close = () => {
    setState("closing");
    setTimeout(() => setState("closed"), 220);
  };

  return (
    <div className="relative h-[38rem] overflow-hidden bg-[#132416] text-foreground">
      <style href="fernleaf-css" precedence="medium">
        {CSS}
      </style>
      <Ferns />
      <div aria-hidden className="absolute inset-0 hidden bg-black/25 dark:block" />

      <div className="relative grid h-full place-items-center p-3 @xl:p-8">
        {state === "closed" ? (
          <button
            type="button"
            onClick={() => {
              setRound((n) => n + 1);
              setState("open");
            }}
            className="drape-press fernleaf-fade inline-flex h-11 items-center gap-2 rounded-full bg-card px-5 text-[14px] font-medium text-card-foreground shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
          >
            <Settings className="size-4" />
            Open Margin settings
          </button>
        ) : (
          <div
            key={round}
            role="dialog"
            aria-label="Margin settings"
            className={cn(
              "flex max-h-[calc(38rem-1.5rem)] w-full flex-col @xl:max-h-[calc(38rem-4rem)] overflow-hidden rounded-[14px] bg-card text-card-foreground shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6),0_0_0_1px_rgba(0,0,0,0.12)] transition-[max-width] duration-300 dark:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.08)]",
              wide ? "max-w-[44rem]" : "max-w-[34rem]",
              state === "closing" ? "fernleaf-close" : "fernleaf-open",
            )}
          >
            <div className="flex shrink-0 items-center gap-3 border-b border-foreground/[0.08] px-4 py-3">
              <div className="group flex gap-2">
                <button
                  type="button"
                  aria-label="Close"
                  onClick={close}
                  className="size-3 rounded-full bg-[#FF5F57] ring-1 ring-black/10"
                />
                <button
                  type="button"
                  aria-label="Minimize"
                  onClick={close}
                  className="size-3 rounded-full bg-[#FEBC2E] ring-1 ring-black/10"
                />
                <button
                  type="button"
                  aria-label={wide ? "Shrink window" : "Widen window"}
                  onClick={() => setWide((w) => !w)}
                  className="grid size-3 place-items-center rounded-full bg-[#28C840] ring-1 ring-black/10"
                >
                  <Maximize2 className="size-2 text-black/60 opacity-0 group-hover:opacity-100" />
                </button>
              </div>
              <span className="text-[14px] font-semibold">Settings</span>
            </div>
            <div className="min-h-0 overflow-y-auto">
              <Rows />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
