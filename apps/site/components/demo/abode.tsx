"use client";

import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { type CSSProperties, useContext, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Abode: the mortgage calculator of a home-buying app, as one soft widget. Pale pistachio
 * backdrop with a huge faint outline mark, a warm off-white shadowless card, a lavender result
 * block with a light rolling monthly figure, segmented down-payment chips, a hatched candy
 * gradient term slider and a magenta pill. Wide frames add an amortisation card beside it.
 */

const CSS = `
.abode-mark { animation: abode-turn 140s linear infinite; transform-origin: 50% 50%; }
@keyframes abode-turn { to { transform: rotate(360deg); } }
.abode-col { display: inline-block; height: 1em; overflow: hidden; vertical-align: top; }
.abode-reel {
  display: flex; flex-direction: column;
  transition: transform 620ms cubic-bezier(0.22, 1, 0.36, 1);
}
.abode-reel > span { height: 1em; line-height: 1; }
.abode-chip {
  transition: background-color 160ms cubic-bezier(0.3, 0.7, 0.4, 1), color 160ms ease,
    box-shadow 160ms ease, transform 160ms cubic-bezier(0.3, 0.7, 0.4, 1);
}
.abode-fill { transition: clip-path 320ms cubic-bezier(0.22, 1, 0.36, 1); }
.abode-thumb, .abode-bubble { transition: left 320ms cubic-bezier(0.22, 1, 0.36, 1); }
.abode-slider[data-drag="true"] .abode-fill,
.abode-slider[data-drag="true"] .abode-thumb,
.abode-slider[data-drag="true"] .abode-bubble { transition: none; }
.abode-pop { animation: abode-pop 320ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes abode-pop { from { transform: translateY(3px) scale(0.9); opacity: 0.4; } }
.abode-hatch {
  background-color: #F1EAEE;
  background-image: repeating-linear-gradient(135deg, rgba(184, 49, 127, 0.16) 0 1.5px, transparent 1.5px 6px);
}
.dark .abode-hatch:not(.light *) {
  background-color: #2C2833;
  background-image: repeating-linear-gradient(135deg, rgba(240, 138, 203, 0.2) 0 1.5px, transparent 1.5px 6px);
}
.abode-slider:has(input:focus-visible) .abode-thumb { outline: 2px solid #B8317F; outline-offset: 3px; }
.dark .abode-slider:not(.light *):has(input:focus-visible) .abode-thumb { outline-color: #F08ACB; }
.abode-chart:has(input:focus-visible) { outline: 2px solid #B8317F; outline-offset: 4px; border-radius: 10px; }
.dark .abode-chart:not(.light *):has(input:focus-visible) { outline-color: #F08ACB; }
.abode-bar { transition: height 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease; }
.abode-glyph { transition: transform 620ms cubic-bezier(0.22, 1, 0.36, 1); }
.abode-swap { animation: abode-swap 320ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes abode-swap { from { opacity: 0; transform: translateY(8px); } }
.abode-check { animation: abode-check 620ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes abode-check { from { transform: scale(0.4) rotate(-30deg); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .abode-mark, .abode-pop, .abode-swap, .abode-check { animation: none; }
  .abode-reel, .abode-chip, .abode-fill, .abode-thumb, .abode-bubble, .abode-bar, .abode-glyph { transition: none; }
}
`;

const SHARES = [5, 10, 15, 20, 25];
const MIN_TERM = 10;
const MAX_TERM = 30;
const START_YEAR = 2027;

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
/** The rate the lender quotes for a term: longer loans cost a little more. */
const rateFor = (term: number) => 4.45 + (term - MIN_TERM) * 0.05;

function monthlyPayment(loan: number, rate: number, years: number) {
  const r = rate / 100 / 12;
  const n = years * 12;
  if (loan <= 0) return 0;
  return (loan * r) / (1 - (1 + r) ** -n);
}

/** Principal and interest paid in each year of the loan. */
function schedule(loan: number, rate: number, years: number) {
  const r = rate / 100 / 12;
  const pay = monthlyPayment(loan, rate, years);
  let balance = loan;
  const out: Array<{ principal: number; interest: number }> = [];
  for (let y = 0; y < years; y++) {
    let principal = 0;
    let interest = 0;
    for (let m = 0; m < 12; m++) {
      const i = balance * r;
      interest += i;
      principal += pay - i;
      balance -= pay - i;
    }
    out.push({ principal, interest });
  }
  return out;
}

/** A figure whose digits roll to their new values. */
function Roll({ text, className }: { text: string; className?: string }) {
  const chars = text.split("");
  return (
    <span className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {chars.map((c, i) => {
          const key = chars.length - i;
          if (!/\d/.test(c)) {
            return (
              <span key={`s${key}`} className="inline-block leading-none">
                {c}
              </span>
            );
          }
          const d = Number(c);
          return (
            <span key={`d${key}`} className="abode-col">
              <span className="abode-reel" style={{ transform: `translateY(${-d}em)` }}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

/** The house-in-a-ring mark, drawn as one thick outline. */
function Mark({
  className,
  stroke,
  style,
}: {
  className?: string;
  stroke: number;
  style?: CSSProperties;
}) {
  return (
    <svg viewBox="0 0 200 200" fill="none" className={className} style={style} aria-hidden>
      <circle cx="100" cy="100" r={88 - stroke / 2} stroke="currentColor" strokeWidth={stroke} />
      <path
        d="M52 112 L100 64 L148 112 M70 96 V150 H130 V96"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TermSlider({ term, onTerm }: { term: number; onTerm: (n: number) => void }) {
  const [drag, setDrag] = useState(false);
  const f = (term - MIN_TERM) / (MAX_TERM - MIN_TERM);
  const pos = `calc(14px + (100% - 28px) * ${f})`;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-medium">Loan term</span>
        <span className="text-[12px] text-muted-foreground">
          {MIN_TERM} years<span className="px-1.5 opacity-50">–</span>
          {MAX_TERM} years
        </span>
      </div>
      <div className="abode-slider relative mt-9 h-7" data-drag={drag}>
        <span
          className="abode-bubble absolute -top-8 z-10 -translate-x-1/2 rounded-full border border-[#E2D9CF] bg-white px-2.5 py-0.5 text-[12px] font-medium text-[#2A2233] dark:border-[#38333F] dark:bg-[#2E2A35] dark:text-[#F3EEF6]"
          style={{ left: pos }}
        >
          <span key={term} className="abode-pop inline-block tabular-nums">
            {term} y
          </span>
        </span>
        <div className="abode-hatch absolute inset-x-0 top-1/2 h-[22px] -translate-y-1/2 overflow-hidden rounded-[8px]">
          <div
            className="abode-fill absolute inset-0 rounded-[8px] bg-[linear-gradient(90deg,#E6EEA0_0%,#F2A6C9_55%,#E0469B_100%)] dark:bg-[linear-gradient(90deg,#8E9A45_0%,#C46A98_55%,#E0469B_100%)]"
            style={{ clipPath: `inset(0 calc((100% - 28px) * ${1 - f}) 0 0 round 8px)` }}
          />
        </div>
        <span
          aria-hidden
          className="abode-thumb absolute top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 rounded-[8px] border border-[#E9D3E2] bg-white shadow-[0_0_0_5px_rgba(224,70,155,0.16)] dark:border-[#4A3A49] dark:bg-[#F6F1EC]"
          style={{ left: pos }}
        />
        <input
          type="range"
          min={MIN_TERM}
          max={MAX_TERM}
          step={1}
          value={term}
          aria-label="Loan term in years"
          aria-valuetext={`${term} years`}
          onChange={(e) => onTerm(Number(e.target.value))}
          onPointerDown={() => setDrag(true)}
          onPointerUp={() => setDrag(false)}
          onPointerCancel={() => setDrag(false)}
          onBlur={() => setDrag(false)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
}

function Amortisation({ loan, rate, term }: { loan: number; rate: number; term: number }) {
  const rows = useMemo(() => schedule(loan, rate, term), [loan, rate, term]);
  const [year, setYear] = useState(0);
  const sel = rows[Math.min(year, rows.length - 1)] ?? { principal: 0, interest: 0 };
  const total = rows.reduce((s, r) => s + r.interest, 0);
  const max = Math.max(1, ...rows.map((r) => r.principal + r.interest));
  return (
    <section
      aria-label="Amortisation"
      className="drape-enter hidden w-[340px] shrink-0 rounded-[24px] bg-card p-5 @3xl:block"
      style={at(3)}
    >
      <h3 className="text-center text-[14px] font-medium">Where each payment goes</h3>
      <div className="mt-5 flex items-end justify-between">
        <div>
          <p className="text-[12px] text-muted-foreground">Year {Math.min(year, term - 1) + 1}</p>
          <p className="mt-1 text-[22px] font-light tracking-[-0.01em]">
            <Roll text={usd(sel.principal)} />
          </p>
          <p className="text-[12px] text-muted-foreground">to principal</p>
        </div>
        <div className="text-right">
          <p className="text-[12px] text-muted-foreground">of {term}</p>
          <p className="mt-1 text-[22px] font-light tracking-[-0.01em] text-[#6F4FA8] dark:text-[#C9B2F2]">
            <Roll text={usd(sel.interest)} />
          </p>
          <p className="text-[12px] text-muted-foreground">to interest</p>
        </div>
      </div>
      <div
        className="abode-chart relative mt-4 flex h-[150px] items-end gap-[3px]"
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const i = Math.floor(((e.clientX - box.left) / box.width) * rows.length);
          setYear(Math.max(0, Math.min(rows.length - 1, i)));
        }}
      >
        {rows.map((r, i) => {
          const h = ((r.principal + r.interest) / max) * 100;
          const p = (r.principal / (r.principal + r.interest || 1)) * 100;
          return (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: one bar per loan year
              key={i}
              className={cn(
                "abode-bar flex flex-1 flex-col-reverse overflow-hidden rounded-[4px]",
                i !== Math.min(year, rows.length - 1) && "opacity-45",
              )}
              style={{ height: `${h}%` }}
            >
              <span
                className="abode-bar block bg-[linear-gradient(0deg,#B8317F,#D452B8)]"
                style={{ height: `${p}%` }}
              />
              <span className="block flex-1 bg-[#D9C6F5] dark:bg-[#5B4A7E]" />
            </div>
          );
        })}
        <input
          type="range"
          min={0}
          max={rows.length - 1}
          value={Math.min(year, rows.length - 1)}
          aria-label="Loan year"
          aria-valuetext={`Year ${year + 1}: ${usd(sel.principal)} principal, ${usd(sel.interest)} interest`}
          onChange={(e) => setYear(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-crosshair opacity-0"
        />
      </div>
      <div className="mt-2 flex justify-between font-mono text-[11px] text-muted-foreground">
        <span>{START_YEAR}</span>
        <span>{START_YEAR + term}</span>
      </div>
      <div className="mt-5 grid gap-2.5 rounded-[14px] bg-[#EDE6DF] px-4 py-3.5 text-[13px] dark:bg-[#1E1B23]">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Total interest</span>
          <Roll text={usd(total)} className="font-medium" />
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Total of payments</span>
          <Roll text={usd(total + loan)} className="font-medium" />
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Paid off in</span>
          <Roll text={String(START_YEAR + term)} className="font-medium" />
        </div>
      </div>
    </section>
  );
}

export function AbodeShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const [price, setPrice] = useState(650000);
  const [share, setShare] = useState(20);
  const [term, setTerm] = useState(25);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");

  const rate = rateFor(term);
  const down = (price * share) / 100;
  const loan = price - down;
  const monthly = monthlyPayment(loan, rate, term);
  const ceiling = Math.round((loan * 1.12) / 1000) * 1000;
  const ref = `NW-${48000 + (Math.round(loan / 1000) % 1000)}`;

  const approve = () => {
    if (state !== "idle" || loan <= 0) return;
    setState("busy");
    setTimeout(() => {
      setState("done");
      notify(`Pre-approval sent · ${ref}`);
    }, 1100);
  };

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="abode-css" precedence="medium">
        {CSS}
      </style>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <Mark
          stroke={34}
          className="abode-mark absolute top-1/2 left-1/2 size-[150%] -translate-x-1/2 -translate-y-1/2 text-[#D5E0A2] @3xl:size-[118%] dark:text-[#252A18]"
        />
      </div>

      <div className="relative h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <div className="drape-enter flex items-center gap-2 px-5 pt-4 @3xl:px-7" style={at(0)}>
          <Mark stroke={22} className="size-5 text-[#3B2A5A] dark:text-[#D9C6F5]" />
          <span className="text-[15px] font-medium tracking-[-0.01em] text-[#3B2A5A] dark:text-[#E9DFFA]">
            nestwell
          </span>
        </div>

        <div className="flex min-h-[calc(100%-3rem)] items-center justify-center gap-4 px-4 pt-3 pb-8">
          <section
            aria-label="Mortgage calculator"
            className="drape-enter relative w-full max-w-[360px] shrink-0 overflow-hidden rounded-[24px] bg-card p-5"
            style={at(1)}
          >
            <h2 className="text-center text-[14px] font-medium">Mortgage calculator</h2>

            <div
              className={cn(
                "grid transition-opacity duration-300",
                state === "done" && "pointer-events-none opacity-0",
              )}
              aria-hidden={state === "done" || undefined}
            >
              <div className="relative mt-4 overflow-hidden rounded-[18px] bg-[#D9C6F5] px-5 pt-5 pb-4 text-[#3B2A5A] dark:bg-[#3A2F52] dark:text-[#EFE6FF]">
                <Mark
                  stroke={14}
                  className="abode-glyph absolute -top-6 -right-6 size-32 text-[#C7AEEE] dark:text-[#4A3D66]"
                  style={{ transform: `rotate(${(term - 25) * 6 + share * 2}deg)` }}
                />
                <p
                  className="relative font-heading text-[46px] leading-none font-light tracking-[-0.02em] @xl:text-[52px]"
                  aria-live="polite"
                >
                  <Roll text={usd(monthly)} />
                </p>
                <p className="relative mt-2 text-[13px] text-[#5E4D7E] dark:text-[#C3B3DE]">
                  per month · {rate.toFixed(2)}% fixed
                </p>
              </div>

              <label className="mt-5 block">
                <span className="text-[13px] font-medium">Home price</span>
                <input
                  inputMode="numeric"
                  value={usd(price)}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 8);
                    setPrice(Number(digits) || 0);
                  }}
                  className="mt-2 h-11 w-full rounded-[14px] bg-white px-3.5 text-[14px] tabular-nums outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-[#B8317F] dark:bg-[#2E2A35] dark:focus-visible:ring-[#F08ACB]"
                />
              </label>

              <div className="mt-5">
                <div className="flex items-baseline justify-between">
                  <span id="abode-down" className="text-[13px] font-medium">
                    Down payment
                  </span>
                  <Roll text={usd(down)} className="text-[13px] text-muted-foreground" />
                </div>
                <div className="mt-2 grid grid-cols-5 gap-1.5">
                  {SHARES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={share === s}
                      aria-label={`${s}% down`}
                      onClick={() => setShare(s)}
                      className={cn(
                        "abode-chip drape-press h-[34px] rounded-[10px] text-[13px] tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-[#B8317F] dark:focus-visible:ring-[#F08ACB]",
                        share === s
                          ? "bg-white font-medium text-[#2A2233] shadow-[0_1px_2px_rgba(42,34,51,0.08)] dark:bg-[#F6F1EC] dark:text-[#2A2233]"
                          : "bg-[#EDE6DF] text-[#4F4757] hover:bg-[#E6DED6] dark:bg-[#2E2A35] dark:text-[#CFC7D6] dark:hover:bg-[#36313E]",
                      )}
                    >
                      {s}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <TermSlider term={term} onTerm={setTerm} />
              </div>

              <dl className="mt-5 grid gap-2 rounded-[14px] bg-[#EDE6DF] px-4 py-3.5 text-[13px] dark:bg-[#1E1B23]">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Loan amount</dt>
                  <dd className="font-medium">
                    <Roll text={usd(loan)} />
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Down payment</dt>
                  <dd className="font-medium">
                    <Roll text={usd(down)} />
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Interest rate</dt>
                  <dd className="font-medium">
                    <Roll text={`${rate.toFixed(2)}%`} />
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={approve}
                disabled={state === "busy"}
                className="drape-press mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#B8317F,#C2409F)] text-[14px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-[#2A2233] focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-90 dark:bg-[linear-gradient(90deg,#F08ACB,#E7A2E0)] dark:text-[#2B0A1F] dark:focus-visible:ring-[#F3EEF6]"
              >
                <span key={state} className="abode-swap inline-flex items-center gap-2">
                  {state === "busy" ? <Loader2 className="size-4 animate-spin" /> : null}
                  {state === "busy" ? "Checking" : "Get pre-approved"}
                </span>
              </button>
            </div>

            {state === "done" ? (
              <div className="abode-swap absolute inset-0 top-12 flex flex-col items-center px-6 pt-10 text-center">
                <span className="abode-check grid size-20 place-items-center rounded-full bg-[#D9C6F5] text-[#3B2A5A] dark:bg-[#3A2F52] dark:text-[#EFE6FF]">
                  <Check className="size-9" strokeWidth={1.75} />
                </span>
                <p className="mt-6 text-[13px] text-muted-foreground">You're pre-approved up to</p>
                <p className="mt-1 font-heading text-[44px] leading-none font-light tracking-[-0.02em] text-[#3B2A5A] dark:text-[#EFE6FF]">
                  <Roll text={usd(ceiling)} />
                </p>
                <p className="mt-4 max-w-[250px] text-[13px] leading-relaxed text-muted-foreground">
                  An adviser will call within one working day. Your letter is valid for 90 days.
                </p>
                <p className="mt-5 rounded-[10px] bg-[#EDE6DF] px-3 py-1.5 font-mono text-[11px] dark:bg-[#1E1B23]">
                  Reference {ref}
                </p>
                <button
                  type="button"
                  onClick={() => setState("idle")}
                  className="drape-press mt-auto mb-6 inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-medium text-[#2A2233] outline-none focus-visible:ring-2 focus-visible:ring-[#B8317F] dark:bg-[#2E2A35] dark:text-[#F3EEF6]"
                >
                  <ArrowLeft className="size-3.5" /> Back to calculator
                </button>
              </div>
            ) : null}
          </section>

          <Amortisation loan={loan} rate={rate} term={term} />
        </div>
      </div>
    </div>
  );
}
