"use client";

import { ArrowRight, LayoutGrid } from "lucide-react";
import { useContext, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Voltage: the chart showcase of an invented React chart kit, Fieldline. Near-black page, one
 * electric lime, a funnel that sweeps in stage by stage, bars that grow, radars that draw their
 * outline. The range chips re-run every chart with new data.
 */

type Range = "7d" | "30d" | "90d";
const RANGES: Array<{ key: Range; label: string }> = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
];

const r2 = (v: number) => Math.round(v * 100) / 100;
const fmt = (v: number) => v.toLocaleString("en-US");

const CSS = `
@keyframes voltage-sweep { from { clip-path: inset(0 100% 0 0); } }
@keyframes voltage-grow { from { transform: scaleY(0); } }
@keyframes voltage-draw { from { stroke-dashoffset: 1; } }
@keyframes voltage-fill { from { opacity: 0; transform: scale(0.4); } }
@keyframes voltage-pop { from { opacity: 0; transform: translate(var(--vx, -50%), 4px); } }
.voltage-sweep { animation: voltage-sweep 760ms cubic-bezier(0.2, 0.7, 0.2, 1) both; animation-delay: calc(var(--i, 0) * 110ms); }
.voltage-grow { transform-origin: bottom; animation: voltage-grow 640ms cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: calc(var(--i, 0) * 35ms); }
.voltage-draw { stroke-dasharray: 1; animation: voltage-draw 1100ms cubic-bezier(0.4, 0, 0.2, 1) both; }
.voltage-fill { transform-box: view-box; transform-origin: 100px 100px; animation: voltage-fill 700ms cubic-bezier(0.2, 0.8, 0.2, 1) 200ms both; }
.voltage-tip { animation: voltage-pop 160ms ease-out both; }
.voltage-scroll { scrollbar-width: thin; }
@media (prefers-reduced-motion: reduce) {
  .voltage-sweep, .voltage-grow, .voltage-draw, .voltage-fill, .voltage-tip { animation: none; }
}
`;

const CARD = "drape-enter flex flex-col rounded-[var(--radius-lg)] border bg-card p-4 @xl:p-5";
const LABEL = "text-[12px] text-muted-foreground";
const NUM = "font-heading text-[28px] leading-none font-semibold tracking-tight tabular-nums";
const DELTA =
  "rounded-full bg-[#C6F432] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#141A00]";

function CardHead({
  label,
  value,
  delta,
  range,
}: {
  label: string;
  value: string;
  delta: string;
  range: Range;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
      <div>
        <p className={LABEL}>{label}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <span key={value} className={cn(NUM, "drape-swap")}>
            {value}
          </span>
          <span className={DELTA}>{delta}</span>
        </div>
      </div>
      <span className="shrink-0 rounded-full border px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
        Last {RANGES.find((r) => r.key === range)?.label}
      </span>
    </div>
  );
}

function CardFoot({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-auto border-t pt-3">
      <p className="text-[13px] font-semibold">{title}</p>
      <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">{text}</p>
    </div>
  );
}

/* ----------------------------------------------------------------- funnel */

const STAGES = ["Visited", "Signed up", "Trial", "Paid"];
const STAGE_COLORS = ["#C6F432", "#4C7DFF", "#9B6BFF", "#FF5C5C"];
const FUNNEL: Record<Range, number[]> = {
  "7d": [3120, 1180, 402, 198],
  "30d": [12480, 4210, 1630, 842],
  "90d": [36900, 13050, 5320, 2710],
};

function funnelPath(i: number, hs: number[]) {
  const mid = 66;
  const x0 = i * 100;
  const x1 = x0 + 100;
  const h = hs[i];
  const hn = hs[i + 1] ?? h;
  const t0 = r2(mid - h / 2);
  const b0 = r2(mid + h / 2);
  const t1 = r2(mid - hn / 2);
  const b1 = r2(mid + hn / 2);
  return `M${x0} ${t0} L${x0 + 56} ${t0} C${x0 + 80} ${t0} ${x0 + 76} ${t1} ${x1} ${t1} L${x1} ${b1} C${x0 + 76} ${b1} ${x0 + 80} ${b0} ${x0 + 56} ${b0} L${x0} ${b0} Z`;
}

function FunnelCard({ range }: { range: Range }) {
  const data = FUNNEL[range];
  const [hover, setHover] = useState<number | null>(null);
  const hs = data.map((v) => Math.max(0.18, v / data[0]) * 124);
  const rate = ((data[3] / data[0]) * 100).toFixed(1);
  return (
    <section className={CARD} style={at(1)}>
      <CardHead label="Paid conversions" value={fmt(data[3])} delta={`${rate}%`} range={range} />
      <div className="relative mt-4 h-[132px]">
        <svg
          key={range}
          viewBox="0 0 400 132"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          aria-hidden
        >
          {data.map((_, i) => (
            <path
              key={STAGES[i]}
              d={funnelPath(i, hs)}
              fill={STAGE_COLORS[i]}
              className="voltage-sweep transition-opacity duration-200"
              style={{ ["--i" as string]: i, opacity: hover === null || hover === i ? 1 : 0.3 }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid grid-cols-4">
          {data.map((v, i) => (
            <button
              key={STAGES[i]}
              type="button"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              aria-label={`${STAGES[i]}: ${fmt(v)}`}
              className="flex items-center justify-start pl-[6%] outline-none"
            >
              <span
                key={`${range}-${v}`}
                className="drape-swap rounded-full bg-[#0B0C0A] px-1.5 py-0.5 font-mono text-[11px] text-white tabular-nums"
              >
                {v >= 10000 ? `${r2(v / 1000).toFixed(1)}k` : fmt(v)}
              </span>
            </button>
          ))}
        </div>
      </div>
      <dl className="mt-4 mb-4 grid grid-cols-2 gap-x-3 gap-y-2 @xl:grid-cols-4">
        {data.map((v, i) => (
          <div
            key={STAGES[i]}
            className={cn(
              "transition-opacity duration-200",
              hover !== null && hover !== i && "opacity-40",
            )}
          >
            <dt className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <span className="size-2 rounded-[2px]" style={{ background: STAGE_COLORS[i] }} />
              {STAGES[i]}
            </dt>
            <dd className="mt-0.5 font-mono text-[12px] tabular-nums">
              {fmt(v)}
              {i > 0 ? (
                <span className="text-muted-foreground">
                  {" "}
                  · {Math.round((v / data[i - 1]) * 100)}%
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
      <CardFoot
        title="Funnel chart"
        text="Stage widths follow your counts, with step rates under every stage."
      />
    </section>
  );
}

/* ------------------------------------------------------------------- bars */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const BARS: Record<Range, Array<{ label: string; v: number }>> = {
  "7d": [820, 1140, 960, 1380, 1520, 690, 610].map((v, i) => ({ label: DAYS[i], v })),
  "30d": [
    2140, 3380, 2760, 4120, 1980, 3650, 4480, 2210, 3020, 4890, 3310, 2640, 5120, 3870, 4300,
  ].map((v, i) => ({ label: `${(i + 1) * 2}`, v })),
  "90d": [11800, 13400, 9600, 14900, 16200, 12100, 15800, 18400, 13900, 17100, 20300, 19200].map(
    (v, i) => ({ label: `W${i + 1}`, v }),
  ),
};
const BAR_DELTA: Record<Range, string> = { "7d": "+4.2%", "30d": "+11.8%", "90d": "+23.5%" };

function BarCard({ range }: { range: Range }) {
  const data = BARS[range];
  const max = Math.max(...data.map((d) => d.v)) * 1.08;
  const total = data.reduce((s, d) => s + d.v, 0);
  const [hover, setHover] = useState<number | null>(null);
  const n = data.length;
  return (
    <section className={CARD} style={at(2)}>
      <CardHead
        label="Gross revenue"
        value={`$${fmt(total)}`}
        delta={BAR_DELTA[range]}
        range={range}
      />
      <div className="relative mt-4 mb-4 h-[170px]">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 bottom-5 flex flex-col justify-between"
        >
          {[0, 1, 2, 3].map((g) => (
            <span key={g} className="border-t border-dashed border-foreground/10" />
          ))}
        </div>
        <div key={range} className="absolute inset-x-0 top-0 bottom-0 flex gap-[3px] @xl:gap-1.5">
          {data.map((d, i) => (
            <button
              key={d.label}
              type="button"
              aria-label={`${d.label}: $${fmt(d.v)}`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="group flex min-w-0 flex-1 flex-col items-center gap-1 outline-none"
            >
              <span className="relative w-full flex-1 overflow-hidden rounded-[5px] bg-foreground/[0.06]">
                <span
                  className={cn(
                    "voltage-grow absolute inset-x-0 bottom-0 rounded-[5px] transition-colors duration-150",
                    hover === null || hover === i
                      ? "bg-[#A8D81C] dark:bg-[#C6F432]"
                      : "bg-[#A8D81C]/45 dark:bg-[#C6F432]/40",
                  )}
                  style={{ height: `${(d.v / max) * 100}%`, ["--i" as string]: i }}
                />
              </span>
              <span
                className={cn(
                  "h-4 truncate font-mono text-[11px] leading-4 text-muted-foreground",
                  n > 10 && i % 2 === 1 && "invisible @xl:visible",
                )}
              >
                {d.label}
              </span>
            </button>
          ))}
        </div>
        {hover !== null ? (
          <div
            key={`${range}-${hover}`}
            className="voltage-tip pointer-events-none absolute z-10 rounded-[var(--radius-sm)] border bg-popover px-2.5 py-1.5 text-popover-foreground shadow-md"
            style={{
              left: `${((hover + 0.5) / n) * 100}%`,
              bottom: `${Math.round((data[hover].v / max) * 150) + 26}px`,
              transform: `translateX(${hover === 0 ? "-15%" : hover === n - 1 ? "-85%" : "-50%"})`,
              ["--vx" as string]: hover === 0 ? "-15%" : hover === n - 1 ? "-85%" : "-50%",
            }}
          >
            <p className="font-mono text-[12px] font-medium whitespace-nowrap tabular-nums">
              ${fmt(data[hover].v)}
            </p>
            <p className="text-[11px] whitespace-nowrap text-muted-foreground">
              {range === "7d"
                ? data[hover].label
                : range === "30d"
                  ? `Day ${data[hover].label}`
                  : `Week ${data[hover].label.slice(1)}`}
            </p>
          </div>
        ) : null}
      </div>
      <CardFoot
        title="Bar chart"
        text="Rounded bars on a quiet track, with a value tip on hover and on focus."
      />
    </section>
  );
}

/* ------------------------------------------------------------------ radar */

function polar(i: number, n: number, r: number) {
  const a = (Math.PI * 2 * i) / n - Math.PI / 2;
  return `${r2(100 + Math.cos(a) * r)},${r2(100 + Math.sin(a) * r)}`;
}
const poly = (vals: number[], max: number) =>
  vals.map((v, i) => polar(i, vals.length, (v / 100) * max)).join(" ");

function RadarCard({
  index,
  label,
  value,
  delta,
  axes,
  now,
  before,
  tone,
  title,
  text,
  range,
}: {
  index: number;
  label: string;
  value: string;
  delta: string;
  axes: string[];
  now: number[];
  before: number[];
  tone: { stroke: string; fill: string };
  title: string;
  text: string;
  range: Range;
}) {
  const R = 70;
  const n = axes.length;
  return (
    <section className={CARD} style={at(index)}>
      <CardHead label={label} value={value} delta={delta} range={range} />
      <div className="mx-auto my-3 w-full max-w-[280px]">
        <svg
          viewBox="-20 0 240 200"
          className="w-full overflow-visible"
          role="img"
          aria-label={title}
        >
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <polygon
              key={f}
              points={poly(Array(n).fill(100), R * f)}
              fill="none"
              className="stroke-foreground/15"
              strokeWidth="1"
            />
          ))}
          {axes.map((a, i) => (
            <line
              key={a}
              x1="100"
              y1="100"
              x2={polar(i, n, R).split(",")[0]}
              y2={polar(i, n, R).split(",")[1]}
              className="stroke-foreground/10"
            />
          ))}
          <g key={range}>
            <polygon
              points={poly(before, R)}
              fill="none"
              className="stroke-foreground/40"
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />
            <polygon
              className={cn("voltage-fill", tone.fill)}
              points={poly(now, R)}
              fillOpacity="0.22"
            />
            <polygon
              className={cn("voltage-draw", tone.stroke)}
              points={poly(now, R)}
              fill="none"
              strokeWidth="2"
              strokeLinejoin="round"
              pathLength={1}
            />
          </g>
          {axes.map((a, i) => {
            const [x, y] = polar(i, n, R + 15)
              .split(",")
              .map(Number);
            return (
              <text
                key={a}
                x={x}
                y={y}
                textAnchor={x < 95 ? "end" : x > 105 ? "start" : "middle"}
                dominantBaseline="middle"
                className="fill-muted-foreground text-[11px]"
              >
                {a}
              </text>
            );
          })}
        </svg>
      </div>
      <CardFoot title={title} text={text} />
    </section>
  );
}

const RADAR_A: Record<Range, { now: number[]; before: number[]; value: string; delta: string }> = {
  "7d": {
    now: [82, 64, 58, 90, 76, 70],
    before: [74, 60, 61, 80, 72, 66],
    value: "312",
    delta: "+3.4%",
  },
  "30d": {
    now: [88, 72, 54, 84, 92, 66],
    before: [76, 66, 58, 78, 80, 60],
    value: "1,424",
    delta: "+6.1%",
  },
  "90d": {
    now: [91, 78, 62, 86, 88, 74],
    before: [70, 64, 55, 74, 79, 58],
    value: "4,087",
    delta: "+9.8%",
  },
};
const RADAR_B: Record<Range, { now: number[]; before: number[]; value: string; delta: string }> = {
  "7d": {
    now: [70, 48, 84, 52, 36, 60],
    before: [66, 50, 72, 44, 30, 58],
    value: "2,906",
    delta: "+2.2%",
  },
  "30d": {
    now: [78, 56, 90, 62, 44, 68],
    before: [64, 52, 76, 50, 38, 60],
    value: "11,380",
    delta: "+7.5%",
  },
  "90d": {
    now: [84, 66, 92, 70, 58, 72],
    before: [60, 48, 70, 46, 34, 52],
    value: "33,712",
    delta: "+14.0%",
  },
};

/* ------------------------------------------------------------------ shell */

export function VoltageShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [range, setRange] = useState<Range>("30d");
  const a = RADAR_A[range];
  const b = RADAR_B[range];
  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="voltage-css" precedence="medium">
        {CSS}
      </style>
      <div className="voltage-scroll absolute inset-0 overflow-x-hidden overflow-y-auto">
        <div className="mx-auto max-w-[1040px] px-4 pt-10 pb-12 @xl:px-8 @3xl:pt-12">
          <header className="flex flex-col items-center text-center">
            <span
              className="drape-enter inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-[12px] text-muted-foreground"
              style={at(0)}
            >
              <span className="size-1.5 rounded-full bg-[#7FA300] dark:bg-[#C6F432]" />
              Fieldline 2.4 adds funnel and radar
            </span>
            <h2
              className="drape-enter mt-4 max-w-[640px] font-heading text-[30px] leading-[1.05] font-semibold tracking-[-0.03em] text-balance @xl:text-[40px] @3xl:text-[48px]"
              style={at(1)}
            >
              Charts that hold up under a second look
            </h2>
            <p
              className="drape-enter mt-3 max-w-[460px] text-[14px] leading-relaxed text-muted-foreground @xl:text-[15px]"
              style={at(2)}
            >
              Funnel, bar, radar and fifteen more React charts. Typed props, keyboard focus on every
              mark, and motion that steps aside for reduced-motion users.
            </p>
            <div className="drape-enter mt-5 flex flex-wrap justify-center gap-2" style={at(3)}>
              <ActionButton
                toast="Copied: npx fieldline add charts"
                done="Copied"
                className="h-10 rounded-full bg-[#C6F432] px-5 text-[13px] font-semibold text-[#141A00] hover:bg-[#D4FA5A]"
              >
                Copy install command
                <ArrowRight className="size-4" />
              </ActionButton>
              <button
                type="button"
                onClick={() => notify("Opening the gallery of 18 charts")}
                className="drape-press inline-flex h-10 items-center gap-2 rounded-full border border-foreground/20 bg-card px-5 text-[13px] font-semibold transition-colors hover:border-foreground/40"
              >
                <LayoutGrid className="size-4" />
                Browse all charts
              </button>
            </div>
          </header>

          <div
            className="drape-enter mt-9 flex flex-wrap items-center justify-between gap-3"
            style={at(4)}
          >
            <p className="text-[13px] text-muted-foreground">
              Sample data from a subscription app. Change the range to replay every chart.
            </p>
            <fieldset className="m-0 flex min-w-0 rounded-full border bg-card p-1">
              <legend className="sr-only">Range</legend>
              {RANGES.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  aria-pressed={range === r.key}
                  onClick={() => setRange(r.key)}
                  className={cn(
                    "rounded-full px-3 py-1 font-mono text-[12px] transition-colors",
                    range === r.key
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {r.key}
                </button>
              ))}
            </fieldset>
          </div>

          <div className="mt-4 grid gap-4 @2xl:grid-cols-2">
            <FunnelCard range={range} />
            <BarCard range={range} />
            <RadarCard
              index={3}
              label="Survey responses"
              value={a.value}
              delta={a.delta}
              axes={["Speed", "Docs", "Pricing", "Support", "Uptime", "API"]}
              now={a.now}
              before={a.before}
              tone={{
                stroke: "stroke-[#6E8F00] dark:stroke-[#C6F432]",
                fill: "fill-[#8DB800] dark:fill-[#C6F432]",
              }}
              title="Radar chart"
              text="Compare this period with the last on one shape; the dashed line is the prior period."
              range={range}
            />
            <RadarCard
              index={4}
              label="Feature sessions"
              value={b.value}
              delta={b.delta}
              axes={["Export", "Filters", "Alerts", "Sharing", "Embeds", "Themes"]}
              now={b.now}
              before={b.before}
              tone={{
                stroke: "stroke-[#6D3FE0] dark:stroke-[#A98BFF]",
                fill: "fill-[#7C4DEB] dark:fill-[#A98BFF]",
              }}
              title="Radar, second series colour"
              text="Any series colour from your theme; labels place themselves around the ring."
              range={range}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
