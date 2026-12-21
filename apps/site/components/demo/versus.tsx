"use client";

import { ChevronDown } from "lucide-react";
import { type MouseEvent, useContext, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Versus: the compare-plans section of a design tool's pricing page. Dark navy, three plan
 * columns, grouped feature rows with checks that draw column by column, prices that roll digit
 * by digit on the billing toggle, and a slate slab that slides to the plan you point at.
 */

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

const CSS = `
.versus-strip { transition: transform 640ms ${EASE}; }
.versus-slab { transition: transform 420ms ${EASE}; }
.versus-thumb { transition: transform 320ms ${EASE}; }
.versus-draw path {
  stroke-dasharray: 1;
  animation: versus-draw 520ms ${EASE} both;
}
@keyframes versus-draw { from { stroke-dashoffset: 1; } }
.versus-dash { animation: versus-fade 420ms ease-out both; }
@keyframes versus-fade { from { opacity: 0; transform: scaleX(0.2); } }
.versus-pop { animation: versus-pop 420ms cubic-bezier(0.3, 1.6, 0.5, 1) both; }
@keyframes versus-pop { from { transform: scale(0.4); opacity: 0; } }
.versus-fold {
  display: grid;
  transition: grid-template-rows 320ms ${EASE};
}
.versus-chev { transition: transform 320ms ${EASE}; }
.versus-run {
  background: linear-gradient(90deg, transparent, currentColor, transparent);
  background-size: 40% 100%;
  background-repeat: no-repeat;
  animation: versus-run 3.2s ease-in-out infinite;
}
@keyframes versus-run {
  from { background-position: -60% 0; }
  to { background-position: 160% 0; }
}
.versus-swap {
  animation: versus-swap 360ms ${EASE} both;
  animation-delay: calc(var(--drape-index, 0) * 30ms);
}
@keyframes versus-swap { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) {
  .versus-draw path, .versus-dash, .versus-pop, .versus-run, .versus-swap { animation: none; }
  .versus-strip, .versus-slab, .versus-thumb, .versus-fold, .versus-chev { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Plan = {
  key: string;
  name: string;
  monthly: number;
  yearly: number;
  desc: string;
  cta: string;
  rec?: boolean;
};

const PLANS: Plan[] = [
  {
    key: "starter",
    name: "Starter",
    monthly: 0,
    yearly: 0,
    desc: "For solo sketching",
    cta: "Start free",
  },
  {
    key: "studio",
    name: "Studio",
    monthly: 24,
    yearly: 19,
    desc: "For small product teams",
    cta: "Start with Studio",
    rec: true,
  },
  {
    key: "scale",
    name: "Scale",
    monthly: 64,
    yearly: 51,
    desc: "For many teams at once",
    cta: "Talk to sales",
  },
];

type Value = boolean | string;
type Group = { name: string; rows: Array<{ label: string; v: [Value, Value, Value] }> };

const GROUPS: Group[] = [
  {
    name: "Core",
    rows: [
      { label: "Projects", v: ["3", "Unlimited", "Unlimited"] },
      { label: "Editors", v: ["1", "Up to 20", "Unlimited"] },
      { label: "Storage", v: ["2 GB", "100 GB", "1 TB"] },
      { label: "Version history", v: ["7 days", "1 year", "Forever"] },
      { label: "Offline mode", v: [false, true, true] },
    ],
  },
  {
    name: "Collaboration",
    rows: [
      { label: "Comments", v: [true, true, true] },
      { label: "Live cursors", v: [true, true, true] },
      { label: "Guest links", v: [false, true, true] },
      { label: "Branching and merge", v: [false, true, true] },
      { label: "Team libraries", v: [false, "5", "Unlimited"] },
    ],
  },
  {
    name: "Security",
    rows: [
      { label: "SSO and SAML", v: [false, false, true] },
      { label: "Audit log", v: [false, "30 days", "Unlimited"] },
      { label: "Data residency", v: [false, false, "EU · US"] },
      { label: "Uptime SLA", v: [false, "99.9%", "99.99%"] },
    ],
  },
];

const REC = PLANS.findIndex((p) => p.rec);
const COLS = "grid grid-cols-[34%_22%_22%_22%]";

/* --------------------------------------------------------------- pieces */

function Price({ value }: { value: number }) {
  const digits = String(value).split("");
  return (
    <span className="inline-flex items-start" role="img" aria-label={`${value} dollars`}>
      <span className="mt-1 mr-0.5 text-[0.45em] font-medium text-muted-foreground">$</span>
      {digits.map((d, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: digit positions
          key={i}
          aria-hidden
          className="relative inline-block h-[1em] w-[0.6em] overflow-hidden"
        >
          <span
            className="versus-strip absolute inset-x-0 top-0 flex flex-col items-center"
            style={{ transform: `translateY(${-Number(d)}em)`, transitionDelay: `${i * 70}ms` }}
          >
            {"0123456789".split("").map((n) => (
              <span key={n} className="block h-[1em] leading-none">
                {n}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

function Mark({ value, delay }: { value: Value; delay: number }) {
  if (value === true) {
    return (
      <span
        role="img"
        aria-label="Included"
        className="versus-draw inline-grid size-6 place-items-center rounded-full bg-[#087A55]/10 text-[#087A55] dark:bg-[#5EF2B5]/12 dark:text-[#5EF2B5]"
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-3.5">
          <path
            d="M3.5 8.5 6.5 11.5 12.5 5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            style={{ animationDelay: `${delay}ms` }}
          />
        </svg>
      </span>
    );
  }
  if (value === false) {
    return (
      <span
        role="img"
        aria-label="Not included"
        className="versus-dash inline-block h-[2px] w-3 rounded-full bg-muted-foreground/45"
        style={{ animationDelay: `${delay}ms` }}
      />
    );
  }
  return <span className="font-mono text-[12px] whitespace-nowrap tabular-nums">{value}</span>;
}

/* ----------------------------------------------------------------- shell */

const focus =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function VersusShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [yearly, setYearly] = useState(false);
  const [col, setCol] = useState(REC);
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [pick, setPick] = useState(REC);

  const start = (p: Plan) => {
    const billing = yearly ? "billed yearly" : "billed monthly";
    if (p.key === "starter") notify("Starter workspace created");
    else if (p.key === "scale") notify("Sales will reach out within a day");
    else notify(`Studio trial started · ${billing}`);
  };

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const c = x < 0.34 ? REC : Math.min(2, Math.floor((x - 0.34) / 0.22));
    if (c !== col) setCol(c);
  };

  const slab = (where: "head" | "body") => (
    <span
      aria-hidden
      className={cn(
        "versus-slab pointer-events-none absolute left-[34%] w-[22%] border-x bg-card",
        where === "head"
          ? "top-0 bottom-0 rounded-t-[16px] border-t"
          : "top-0 bottom-0 rounded-b-[16px] border-b",
      )}
      style={{ transform: `translateX(${col * 100}%)` }}
    />
  );

  const toggle = (
    <div className="flex items-center gap-3">
      <div className="relative grid grid-cols-2 rounded-full border bg-card p-1">
        <span
          aria-hidden
          className="versus-thumb absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-secondary"
          style={{ transform: `translateX(${yearly ? 100 : 0}%)` }}
        />
        {(["Monthly", "Yearly"] as const).map((label, i) => {
          const on = yearly === (i === 1);
          return (
            <button
              key={label}
              type="button"
              aria-pressed={on}
              onClick={() => setYearly(i === 1)}
              className={cn(
                "drape-press relative h-8 rounded-full px-4 text-[13px] font-medium transition-colors",
                on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                focus,
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
      <span
        key={yearly ? "y" : "m"}
        className={cn(
          "rounded-full px-2 py-0.5 font-mono text-[11px] font-medium",
          yearly
            ? "versus-pop bg-[#087A55]/12 text-[#076C4A] dark:bg-[#5EF2B5]/15 dark:text-[#5EF2B5]"
            : "bg-secondary text-muted-foreground",
        )}
      >
        save 20%
      </span>
    </div>
  );

  let rowIndex = 0;

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="versus-css" precedence="medium">
        {CSS}
      </style>
      <div
        className="h-full overflow-y-auto px-5 pt-7 pb-8 @3xl:px-10"
        style={{ scrollbarWidth: "thin" }}
      >
        {/* heading */}
        <div className="flex flex-col gap-4 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <div>
            <p className="drape-enter font-mono text-[11px] text-muted-foreground" style={at(0)}>
              Plans · prices in USD per editor
            </p>
            <h2
              className="drape-enter mt-2 font-heading text-[30px] leading-[1.04] font-semibold tracking-[-0.03em] @xl:text-[38px] @4xl:text-[42px]"
              style={at(1)}
            >
              Every plan, line by line.
            </h2>
          </div>
          <div className="drape-enter" style={at(2)}>
            {toggle}
          </div>
        </div>

        {/* table, wide */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer follows the column; focus on each plan's button does the same for keyboards */}
        <div
          className="drape-enter relative mt-6 hidden @2xl:block"
          style={at(3)}
          onMouseMove={onMove}
          onMouseLeave={() => setCol(REC)}
        >
          {/* sticky plan header */}
          <div className={cn(COLS, "sticky top-0 z-20 bg-background")}>
            {slab("head")}
            <div className="relative flex items-end pr-4 pb-4">
              <p className="text-[13px] text-muted-foreground">
                {yearly ? "Billed yearly, two months on us." : "Billed monthly, cancel any time."}
              </p>
            </div>
            {PLANS.map((p, i) => (
              <div key={p.key} className="relative px-3 pt-5 pb-4 @4xl:px-4">
                {p.rec ? (
                  <span
                    aria-hidden
                    className="absolute inset-x-3 top-0 h-[2px] overflow-hidden rounded-full"
                  >
                    <span className="versus-run block size-full text-[#087A55] dark:text-[#5EF2B5]" />
                  </span>
                ) : null}
                <div className="flex items-center gap-2">
                  <p className="font-heading text-[16px] font-semibold">{p.name}</p>
                  {p.rec ? (
                    <span className="rounded-full bg-[#087A55] px-2 py-0.5 font-mono text-[10px] font-medium text-white dark:bg-[#5EF2B5] dark:text-[#04140D]">
                      Most picked
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 flex items-end gap-1.5 font-heading text-[34px] leading-none font-semibold tracking-[-0.03em] @4xl:text-[40px]">
                  <Price value={yearly ? p.yearly : p.monthly} />
                  <span className="mb-1 text-[12px] font-normal tracking-normal text-muted-foreground">
                    /mo
                  </span>
                </p>
                <p className="mt-1.5 truncate text-[12px] text-muted-foreground">{p.desc}</p>
                <button
                  type="button"
                  onClick={() => start(p)}
                  onFocus={() => setCol(i)}
                  onBlur={() => setCol(REC)}
                  className={cn(
                    "drape-press mt-3 h-9 w-full truncate rounded-[12px] px-2 text-[13px] font-semibold transition-[filter,background-color]",
                    p.rec
                      ? "bg-primary text-primary-foreground hover:brightness-110"
                      : "border bg-secondary text-secondary-foreground hover:bg-accent",
                    focus,
                  )}
                >
                  {p.cta}
                </button>
              </div>
            ))}
          </div>

          {/* rows */}
          <div className="relative">
            {slab("body")}
            {GROUPS.map((g) => {
              const shut = !!closed[g.name];
              return (
                <div key={g.name} className="relative">
                  <button
                    type="button"
                    aria-expanded={!shut}
                    onClick={() => setClosed((c) => ({ ...c, [g.name]: !shut }))}
                    className={cn(
                      "flex h-11 w-full items-center gap-2 border-b text-left text-[13px] font-semibold transition-colors hover:text-foreground",
                      "focus-visible:bg-secondary/60 outline-none",
                    )}
                  >
                    <ChevronDown
                      className={cn(
                        "versus-chev size-4 text-muted-foreground",
                        shut && "-rotate-90",
                      )}
                    />
                    {g.name}
                    <span className="font-mono text-[11px] font-normal text-muted-foreground">
                      {g.rows.length}
                    </span>
                  </button>
                  <div className="versus-fold" style={{ gridTemplateRows: shut ? "0fr" : "1fr" }}>
                    <div className="min-h-0 overflow-hidden">
                      {g.rows.map((r) => {
                        rowIndex += 1;
                        const ri = rowIndex;
                        return (
                          <div key={r.label} className={cn(COLS, "h-11 items-center border-b")}>
                            <p className="truncate pr-3 pl-6 text-[13px] text-foreground/85">
                              {r.label}
                            </p>
                            {r.v.map((v, ci) => (
                              <div
                                // biome-ignore lint/suspicious/noArrayIndexKey: fixed plan columns
                                key={ci}
                                className="relative flex justify-center px-2"
                              >
                                <Mark value={v} delay={420 + ci * 200 + ri * 22} />
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
            <div className={cn(COLS, "relative h-6")} />
          </div>
        </div>

        {/* narrow: plan picker and one list */}
        <div className="drape-enter mt-6 @2xl:hidden" style={at(3)}>
          <div className="relative grid grid-cols-3 rounded-[14px] border bg-card p-1">
            <span
              aria-hidden
              className="versus-thumb absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/3)] rounded-[10px] bg-secondary"
              style={{ transform: `translateX(${pick * 100}%)` }}
            />
            {PLANS.map((p, i) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={pick === i}
                onClick={() => setPick(i)}
                className={cn(
                  "drape-press relative h-10 rounded-[10px] text-[13px] font-medium transition-colors",
                  pick === i ? "text-foreground" : "text-muted-foreground",
                  focus,
                )}
              >
                {p.name}
              </button>
            ))}
          </div>

          {(() => {
            const p = PLANS[pick];
            return (
              <div key={p.key} className="mt-4">
                <div className="versus-swap flex items-end justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 font-heading text-[18px] font-semibold">
                      {p.name}
                      {p.rec ? (
                        <span className="rounded-full bg-[#087A55] px-2 py-0.5 font-mono text-[10px] font-medium text-white dark:bg-[#5EF2B5] dark:text-[#04140D]">
                          Most picked
                        </span>
                      ) : null}
                    </p>
                    <p className="text-[12px] text-muted-foreground">{p.desc}</p>
                  </div>
                  <p className="flex items-end gap-1 font-heading text-[36px] leading-none font-semibold tracking-[-0.03em]">
                    <Price value={yearly ? p.yearly : p.monthly} />
                    <span className="mb-1 text-[12px] font-normal tracking-normal text-muted-foreground">
                      /mo
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => start(p)}
                  className={cn(
                    "drape-press mt-4 h-11 w-full rounded-[12px] text-[14px] font-semibold transition-[filter]",
                    p.rec
                      ? "bg-primary text-primary-foreground"
                      : "border bg-secondary text-secondary-foreground",
                    focus,
                  )}
                >
                  {p.cta}
                </button>
                <div className="mt-4">
                  {GROUPS.map((g, gi) => (
                    <div key={g.name} className="mt-3 first:mt-0">
                      <p className="border-b pb-2 font-mono text-[11px] text-muted-foreground">
                        {g.name}
                      </p>
                      {g.rows.map((r, i) => (
                        <div
                          key={r.label}
                          className="versus-swap flex h-11 items-center justify-between gap-3 border-b"
                          style={at(gi * 5 + i)}
                        >
                          <span className="truncate text-[13px]">{r.label}</span>
                          <Mark value={r.v[pick]} delay={gi * 120 + i * 30} />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        <p className="drape-enter mt-6 font-mono text-[11px] text-muted-foreground" style={at(4)}>
          All plans include unlimited viewers. Prices exclude tax.
        </p>
      </div>
    </div>
  );
}
