"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Page } from "./parts";

/*
 * Sprout: the feature section of a savings app's landing page. A list of features on the
 * left opens one at a time, with a thin bar that fills and hands over to the next; on the
 * right a bright green panel, dotted at the edges, shows what that feature just did.
 */

const FEATURES = [
  {
    name: "Payday",
    body: "The minute your salary clears, Sprout tucks a slice away, before rent, takeout or anything else gets a say.",
    who: "Northwind Ltd",
    mark: "N",
    meta: "Salary · Fri, 9:00 AM",
    amount: "$3,200.00",
    pill: "+$320.00 to savings",
  },
  {
    name: "Round-ups",
    body: "Every card payment rounds up to the next dollar. The spare change lands in your pot before the day is out.",
    who: "Bluebell Café",
    mark: "B",
    meta: "Card · Tue, 8:14 AM",
    amount: "$4.60",
    pill: "+$0.40 rounded up",
  },
  {
    name: "Morning",
    body: "At 7:00 each day Sprout looks at what you spent yesterday and sweeps up whatever you didn't need.",
    who: "Morning sweep",
    mark: "M",
    meta: "Automatic · Wed, 7:00 AM",
    amount: "$18.25",
    pill: "+$18.25 swept",
  },
  {
    name: "Safe to spend",
    body: "One number, updated after every payment: what is left once bills, goals and next month's rent are covered.",
    who: "Safe to spend",
    mark: "S",
    meta: "Until payday · 9 days",
    amount: "$412.70",
    pill: "$45.85 a day",
  },
  {
    name: "Group pots",
    body: "Save for the lake cabin with three friends. Everyone sees the pot, and nobody has to chase anybody.",
    who: "Lake cabin, June",
    mark: "L",
    meta: "4 people · 68% there",
    amount: "$1,360.00",
    pill: "+$50.00 from Maya",
  },
  {
    name: "Anytime",
    body: "Need it back? Move money out of any pot in seconds. No fees, no notice period, no questions.",
    who: "Withdrawal",
    mark: "W",
    meta: "Instant · Thu, 6:42 PM",
    amount: "$120.00",
    pill: "Back in your account",
  },
];

/* Dot clusters around the panel's edges: x = bright dot, o = faint dot. */
const CLUSTERS: Array<{ rows: string[]; pos: string }> = [
  { rows: ["x.x.xx", ".x.xo.", "..x.x.", "x..o.."], pos: "left-[6%] top-[5%]" },
  { rows: ["xx.x.x", ".xxx.o", "o.x.x.", "..x..."], pos: "left-[44%] top-[4%]" },
  { rows: ["..x.x", ".xx.x", "x.xx.", ".x.xo", "..x.x", "...x."], pos: "right-[4%] top-[14%]" },
  { rows: ["x.", "ox", ".x", "x."], pos: "left-[3%] top-[42%]" },
  { rows: [".x", "x.", "xx", ".o"], pos: "right-[10%] top-[48%]" },
  { rows: [".x..", "x.x.", "xx.x", "x.xo", ".xx."], pos: "left-[5%] bottom-[5%]" },
  { rows: ["..x.x.", "x.x.xx", ".xo.x."], pos: "left-[40%] bottom-[4%]" },
  { rows: ["...x.", ".x.xx", "x.xx.", ".xx.x", "o.x.x"], pos: "right-[4%] bottom-[6%]" },
];

const GAP = 9;

function Cluster({ rows, k }: { rows: string[]; k: number }) {
  const w = rows[0].length * GAP;
  const h = rows.length * GAP;
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden
      className="sprout-drift"
      style={{ animationDelay: `${-k * 1.3}s` }}
    >
      {rows.flatMap((row, r) =>
        row.split("").map((c, col) => {
          if (c === ".") return null;
          const twinkle = (r + col + k) % 3 === 0;
          return (
            <circle
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed pattern
              key={`${r}-${col}`}
              cx={col * GAP + GAP / 2}
              cy={r * GAP + GAP / 2}
              r={2.3}
              fill="#fff"
              opacity={c === "o" ? 0.5 : 0.95}
              className={twinkle ? "sprout-twinkle" : undefined}
              style={
                twinkle
                  ? { animationDelay: `${(((r * 7 + col * 13 + k * 5) % 17) * 0.23).toFixed(2)}s` }
                  : undefined
              }
            />
          );
        }),
      )}
    </svg>
  );
}

const CSS = `
@keyframes sprout-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes sprout-twinkle { 0%, 100% { opacity: 0.95; } 45% { opacity: 0.15; } 60% { opacity: 0.7; } }
@keyframes sprout-drift { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(3px, -4px); } }
@keyframes sprout-card { from { opacity: 0; transform: translateY(18px) scale(0.97); } }
@keyframes sprout-pop {
  0% { opacity: 0; transform: translate(-50%, 10px) scale(0.6); }
  70% { opacity: 1; transform: translate(-50%, -2px) scale(1.05); }
  100% { transform: translate(-50%, 0) scale(1); }
}
@keyframes sprout-text { from { opacity: 0; transform: translateY(6px); } }
.sprout-fill { transform-origin: left; animation: sprout-fill 5s linear both; }
.sprout-list:hover .sprout-fill { animation-play-state: paused; }
.sprout-twinkle { animation: sprout-twinkle 3.4s ease-in-out infinite; }
.sprout-drift { animation: sprout-drift 7s ease-in-out infinite; }
.sprout-card { animation: sprout-card 560ms cubic-bezier(0.2, 0.9, 0.3, 1.15) both; }
.sprout-pop { transform: translate(-50%, 0); animation: sprout-pop 520ms cubic-bezier(0.3, 0.8, 0.3, 1) 220ms both; }
.sprout-text { animation: sprout-text 420ms ease-out 120ms both; }
.sprout-row { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 420ms cubic-bezier(0.3, 0.8, 0.3, 1); }
.sprout-row[data-open="true"] { grid-template-rows: 1fr; }
@media (prefers-reduced-motion: reduce) {
  .sprout-fill, .sprout-twinkle, .sprout-drift, .sprout-card, .sprout-pop, .sprout-text { animation: none; }
  .sprout-row { transition: none; }
}
`;

export function SproutShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [active, setActive] = useState(0);
  const [round, setRound] = useState(0);
  const f = FEATURES[active];

  const open = (i: number) => {
    setActive(i);
    setRound((r) => r + 1);
  };

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background font-sans text-foreground">
      <style href="sprout-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto">
        <div className="grid gap-8 p-5 @xl:p-8 @3xl:h-full @3xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] @3xl:items-center @3xl:gap-12 @3xl:p-12">
          <div className="min-w-0">
            <p className="text-[12px] font-semibold tracking-[0.12em] text-[#2E8F3A] uppercase dark:text-[#7EDB78]">
              How Sprout works
            </p>
            <h2 className="mt-2 font-heading text-[26px] leading-[1.1] font-bold tracking-tight @xl:text-[30px]">
              Your savings grow
              <br />
              while you get on with life.
            </h2>

            <ul className="sprout-list mt-6 grid">
              {FEATURES.map((item, i) => {
                const on = i === active;
                return (
                  <li key={item.name}>
                    <button
                      type="button"
                      aria-expanded={on}
                      onClick={() => open(i)}
                      className={cn(
                        "w-full rounded-[var(--radius-lg)] text-left transition-colors duration-300",
                        on ? "bg-muted px-4 pt-0 pb-4" : "px-4 hover:bg-muted/50",
                      )}
                    >
                      {on ? (
                        <span className="block h-[3px] overflow-hidden rounded-full bg-foreground/10">
                          <span
                            key={`${active}-${round}`}
                            className="sprout-fill block h-full rounded-full bg-[#2E8F3A] dark:bg-[#7EDB78]"
                            onAnimationEnd={() => setActive((a) => (a + 1) % FEATURES.length)}
                          />
                        </span>
                      ) : null}
                      <span
                        className={cn(
                          "block py-3 text-[14.5px] font-semibold",
                          on ? "pb-1.5 text-foreground" : "border-b text-muted-foreground",
                          i === active - 1 && "border-transparent",
                        )}
                      >
                        {item.name}
                      </span>
                      <span className="sprout-row" data-open={on}>
                        <span className="overflow-hidden">
                          <span
                            key={on ? `t-${round}-${active}` : "t"}
                            className={cn(
                              "block max-w-[34ch] text-[13.5px] leading-relaxed text-muted-foreground",
                              on && "sprout-text",
                            )}
                          >
                            {item.body}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="relative h-[21rem] min-w-0 overflow-hidden rounded-[22px] bg-[#6CCF67] @3xl:h-[30rem] dark:bg-[#3E9E45]">
            {CLUSTERS.map((c, k) => (
              <div key={c.pos} className={cn("absolute", c.pos)}>
                <Cluster rows={c.rows} k={k} />
              </div>
            ))}

            <div className="absolute inset-0 grid place-items-center p-6">
              <div className="relative w-[min(19rem,100%)]">
                <span
                  key={`p-${active}-${round}`}
                  className="sprout-pop absolute -top-10 left-1/2 rounded-full bg-[#2B7F34] px-3 py-1 text-[12px] font-semibold whitespace-nowrap text-white ring-1 ring-white/70"
                >
                  {f.pill}
                </span>
                <div
                  key={`c-${active}-${round}`}
                  className="sprout-card flex items-center gap-3 rounded-[14px] bg-white p-3.5 text-[#121512] shadow-[0_10px_30px_-12px_rgba(16,60,20,0.45)] dark:bg-[#111511] dark:text-[#EDF2EB]"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#121512] text-[13px] font-bold text-white dark:bg-[#EDF2EB] dark:text-[#121512]">
                    {f.mark}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold">{f.who}</span>
                    <span className="block truncate text-[12px] text-[#5F665D] dark:text-[#A3AC9F]">
                      {f.meta}
                    </span>
                  </span>
                  <span className="text-[15px] font-semibold tabular-nums">{f.amount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
