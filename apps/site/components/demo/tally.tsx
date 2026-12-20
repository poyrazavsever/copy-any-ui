"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { Page } from "./parts";

/*
 * Tally: the "mark as paid" moment of an invoicing app. An invoice lies on the desk in
 * perspective, a chunky white date block with three wheels sits on top of it, and pressing Done
 * slams a red rubber stamp onto the sheet. Undo lifts it off again. Numerals are mono throughout.
 */

const RED = "#C8372D";
const ROW = 28;

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
const YEARS = ["2024", "2025", "2026", "2027", "2028"];

const LINES = [
  { item: "Design system audit", qty: "6.00", rate: "$95/h", amount: "$570.00" },
  { item: "Prototype build", qty: "8.50", rate: "$95/h", amount: "$807.50" },
  { item: "Handoff session", qty: "2.00", rate: "$95/h", amount: "$190.00" },
];

const CSS = `
.tally-wheel { scrollbar-width: none; scroll-snap-type: y mandatory; overscroll-behavior: contain; }
.tally-wheel::-webkit-scrollbar { display: none; }
.tally-sheet { transform: rotateX(30deg); transform-origin: 50% 0; }
.tally-block {
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.9),
    0 5px 0 #D9DADF,
    0 13px 0 #1E1F24,
    0 36px 44px -16px rgba(20,22,30,0.45);
}
.dark .tally-block {
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.08),
    0 5px 0 #3A3C43,
    0 13px 0 #050506,
    0 36px 44px -16px rgba(0,0,0,0.7);
}
.tally-stamp { transform: rotate(-6deg); }
.tally-stamp[data-anim="slam"] { animation: tally-slam 560ms cubic-bezier(0.2, 0.8, 0.3, 1) both; }
.tally-stamp[data-anim="lift"] { animation: tally-lift 380ms cubic-bezier(0.5, 0, 0.8, 0.4) both; }
@keyframes tally-slam {
  0% { opacity: 0; transform: translateY(-40px) scale(2.3) rotate(-16deg); }
  55% { opacity: 1; transform: scale(0.93) rotate(-5deg); }
  75% { transform: scale(1.03) rotate(-6.4deg); }
  100% { opacity: 1; transform: rotate(-6deg); }
}
@keyframes tally-lift {
  from { opacity: 1; transform: rotate(-6deg); }
  to { opacity: 0; transform: translateY(-36px) scale(1.7) rotate(-13deg); }
}
.tally-thump { animation: tally-thump 520ms ease-out both; }
@keyframes tally-thump {
  0%, 45% { transform: none; }
  60% { transform: translateY(4px) scale(0.994); }
  100% { transform: none; }
}
.tally-rise { animation: tally-rise 700ms cubic-bezier(0.2, 0.9, 0.3, 1.1) both; animation-delay: var(--tally-d); }
@keyframes tally-rise {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: none; }
}
.tally-swap { animation: tally-swap 300ms ease-out both; }
@keyframes tally-swap {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .tally-stamp[data-anim], .tally-thump, .tally-rise, .tally-swap { animation: none !important; }
}
`;

/* ------------------------------------------------------------------ wheel */

function Wheel({
  items,
  value,
  onChange,
  label,
}: {
  items: string[];
  value: number;
  onChange: (i: number) => void;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Place the wheel on its starting value once; after that the scroll position is the truth.
  // biome-ignore lint/correctness/useExhaustiveDependencies: run on mount only
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = value * ROW;
  }, []);

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center">
      <div
        ref={ref}
        role="listbox"
        aria-label={label}
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            const i = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / ROW)));
            onChange(i);
          }, 60);
        }}
        onKeyDown={(e) => {
          const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          const i = Math.max(0, Math.min(items.length - 1, value + d));
          ref.current?.scrollTo({ top: i * ROW, behavior: "smooth" });
        }}
        className="tally-wheel relative z-10 w-full overflow-y-auto"
        style={{ height: ROW * 3, paddingBlock: ROW }}
      >
        {items.map((it, i) => (
          <button
            key={it}
            type="button"
            role="option"
            aria-selected={i === value}
            tabIndex={-1}
            onClick={() => ref.current?.scrollTo({ top: i * ROW, behavior: "smooth" })}
            className={cn(
              "block w-full snap-center text-center font-mono transition-[opacity,color,font-size] duration-200",
              i === value
                ? "text-[17px] font-semibold text-[#17181C] dark:text-[#F2F3F5]"
                : "text-[14px] text-[#17181C]/45 dark:text-[#F2F3F5]/45",
            )}
            style={{
              height: ROW,
              lineHeight: `${ROW}px`,
              opacity: Math.abs(i - value) > 1 ? 0.35 : 1,
            }}
          >
            {it}
          </button>
        ))}
      </div>
      <span className="mt-1.5 text-[11px] font-medium tracking-[0.16em] text-[#5F626B] dark:text-[#A3A6AE]">
        {label.toUpperCase()}
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------- section */

const fmt = (d: number, m: number, y: number) => {
  const dim = new Date(Number(YEARS[y]), m + 1, 0).getDate();
  return `${Math.min(d + 1, dim)} ${MONTHS[m].charAt(0)}${MONTHS[m].slice(1).toLowerCase()} ${YEARS[y]}`;
};

export function TallyShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [day, setDay] = useState(14);
  const [month, setMonth] = useState(8);
  const [year, setYear] = useState(2);
  const [paid, setPaid] = useState(true);
  const [stamped, setStamped] = useState(fmt(14, 8, 2));
  const [anim, setAnim] = useState<"slam" | "lift">("slam");
  const [key, setKey] = useState(0);

  const picked = fmt(day, month, year);
  const changed = paid && anim === "slam" && picked !== stamped;

  const done = () => {
    setStamped(picked);
    setPaid(true);
    setAnim("slam");
    setKey((k) => k + 1);
  };
  const undo = () => {
    if (!paid || anim === "lift") return;
    setAnim("lift");
    setTimeout(() => setPaid(false), 380);
  };

  const showPaid = paid && anim === "slam";
  const ink = "text-[#17181C] dark:text-[#E9EAEE]";
  const soft = "text-[#5F626B] dark:text-[#A3A6AE]";

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="tally-css" precedence="medium">
        {CSS}
      </style>

      {/* the invoice, lying on the desk */}
      <div className="absolute inset-x-0 top-[10.75rem] bottom-0 @2xl:top-[5.25rem]">
        <div
          className="tally-rise mx-auto w-[min(34rem,92%)] [perspective:1300px]"
          style={{ "--tally-d": "80ms" } as CSSProperties}
        >
          <div className="tally-sheet">
            <div key={key} className={cn("tally-thump", ink)}>
              <article className="relative rounded-[4px] bg-white px-5 pt-6 pb-10 shadow-[0_30px_60px_-30px_rgba(20,22,30,0.45)] @xl:px-9 @xl:pt-8 dark:bg-[#1C1D21]">
                <h3 className="font-heading text-2xl font-semibold tracking-[-0.01em]">Invoice</h3>
                <p className={cn("text-xs", soft)}>Northfold Studio</p>
                <dl
                  className={cn(
                    "mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[11px]",
                    soft,
                  )}
                >
                  <dt className="font-semibold">No.</dt>
                  <dd className="font-mono">INV-0419</dd>
                  <dt className="font-semibold">Billed to</dt>
                  <dd>Harrow & Pine Co.</dd>
                  <dt className="font-semibold">Due</dt>
                  <dd className="font-mono">30 Sep 2026</dd>
                </dl>

                <p className="mt-5 text-sm font-semibold">Description of services</p>
                <div className="mt-2 text-xs">
                  {LINES.map((l) => (
                    <div
                      key={l.item}
                      className="grid grid-cols-[1fr_auto_auto] gap-x-4 border-[#E4E5E9] border-b py-1.5 @xl:grid-cols-[1fr_auto_auto_auto] dark:border-[#2E3036]"
                    >
                      <span className="truncate italic">{l.item}</span>
                      <span className="font-mono">{l.qty}</span>
                      <span className={cn("hidden font-mono @xl:block", soft)}>{l.rate}</span>
                      <span className="text-right font-mono">{l.amount}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-col items-end">
                  <span className={cn("text-[11px] font-semibold", soft)}>Total amount due</span>
                  <span className="font-mono text-xl font-semibold tracking-tight">$1,567.50</span>
                </div>

                <div className="mt-6 flex items-end justify-between gap-4">
                  <div className={cn("text-[11px] leading-relaxed", soft)}>
                    <p className="font-semibold">Payment</p>
                    <p>Bank transfer, ref INV-0419</p>
                    <p>Payable to Northfold Studio</p>
                  </div>
                  {paid ? (
                    <div
                      key={`stamp-${key}`}
                      data-anim={anim}
                      className="tally-stamp shrink-0 rounded-[8px] border-[3px] border-[#C8372D] p-[3px] text-[#C8372D] mix-blend-multiply dark:border-[#FF6B5E] dark:text-[#FF6B5E] dark:mix-blend-normal"
                    >
                      <div className="rounded-[4px] border-[1.5px] border-current px-3 py-1 text-center @xl:px-4">
                        <span className="block text-[11px] font-semibold tracking-[0.3em]">
                          PAID
                        </span>
                        <span className="block font-heading text-xl font-extrabold leading-tight tracking-tight uppercase @xl:text-2xl">
                          {stamped}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-3 py-1 font-mono text-[11px]",
                        soft,
                      )}
                    >
                      UNPAID
                    </span>
                  )}
                </div>

                <div className={cn("mt-10 flex justify-between text-[11px] italic", soft)}>
                  <span>Thanks for the good work together.</span>
                  <span className="not-italic font-mono">northfold.studio</span>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>

      {/* the date block */}
      <div
        className="tally-rise absolute top-5 left-1/2 z-20 w-[16.5rem] -translate-x-1/2 @2xl:top-6 @2xl:left-[50%] @2xl:w-[19rem] @2xl:translate-x-[-6%]"
        style={{ "--tally-d": "260ms" } as CSSProperties}
      >
        <div className="tally-block rounded-[1.4rem] bg-white px-3 pt-2.5 pb-3 dark:bg-[#2A2B31]">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#5F626B] dark:text-[#A3A6AE]">
              PAID ON
            </span>
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-full transition-colors",
                showPaid ? "" : "bg-[#C9CBD1] dark:bg-[#4A4C53]",
              )}
              style={showPaid ? { background: RED } : undefined}
            />
          </div>
          <div className="relative mt-1 flex gap-1">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 rounded-[10px] bg-[#EEEFF2] dark:bg-[#3A3C43]"
              style={{ top: ROW, height: ROW }}
            />
            <Wheel items={DAYS} value={day} onChange={setDay} label="Day" />
            <Wheel items={MONTHS} value={month} onChange={setMonth} label="Month" />
            <Wheel items={YEARS} value={year} onChange={setYear} label="Year" />
          </div>
        </div>
      </div>

      {/* fade + toast */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-36 bg-gradient-to-t from-background via-background/85 to-transparent" />
      <div
        className="tally-rise absolute inset-x-0 bottom-5 z-30 flex justify-center px-3"
        style={{ "--tally-d": "520ms" } as CSSProperties}
      >
        <div className="flex items-center gap-1 rounded-full bg-[#1E1F24] py-1.5 pr-1.5 pl-4 text-[13px] text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] dark:border dark:border-[#3A3C43]">
          <span
            aria-hidden
            className="mr-1.5 size-2 shrink-0 rounded-full transition-colors"
            style={{ background: showPaid ? RED : "#8A8D96" }}
          />
          <span
            key={`${showPaid}-${changed}-${stamped}`}
            className="tally-swap mr-2 whitespace-nowrap"
            aria-live="polite"
          >
            {showPaid ? (
              changed ? (
                <>
                  <span className="hidden @xl:inline">Move to </span>
                  <span className="@xl:hidden">To </span>
                  <span className="font-mono">{picked}</span>
                </>
              ) : (
                <>
                  <span className="hidden @xl:inline">Marked as paid · </span>
                  <span className="@xl:hidden">Paid · </span>
                  <span className="font-mono">{stamped}</span>
                </>
              )
            ) : (
              <>
                <span className="hidden @xl:inline">Unpaid · paid on </span>
                <span className="@xl:hidden">Paid on </span>
                <span className="font-mono">{picked}</span>?
              </>
            )}
          </span>
          {showPaid ? (
            <button
              type="button"
              onClick={undo}
              className="drape-press rounded-full px-3 py-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              Undo
            </button>
          ) : null}
          <button
            type="button"
            onClick={done}
            className="drape-press rounded-full bg-white px-4 py-1.5 font-semibold text-[#17181C] transition-colors hover:bg-[#E9EAEE]"
          >
            {showPaid && !changed ? "Done" : "Stamp"}
          </button>
        </div>
      </div>
    </div>
  );
}
