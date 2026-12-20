"use client";

import { Check, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Brass: the checkout of a certification board, set as two dark windows side by side. Pick
 * an exam level and a seat, and the order on the right recounts itself. Mono labels with wide
 * tracking, hairline rules, and pale gold only for what is chosen or what you press.
 */

const CSS = `
.brass-flash {
  animation: brass-flash 0.7s ease-out both;
}
.brass-in {
  animation: brass-in 0.45s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}
.brass-ring {
  transition: border-color 0.25s ease, background-color 0.25s ease, box-shadow 0.25s ease;
}
@keyframes brass-flash {
  from { background-color: color-mix(in oklab, #E6D9A8 22%, transparent); }
}
@keyframes brass-in {
  from { opacity: 0; transform: translateY(-4px); }
}
@media (prefers-reduced-motion: reduce) {
  .brass-flash, .brass-in { animation: none; }
  .brass-ring { transition: none; }
}
`;

const GOLD = "border-[#8A6F1F] dark:border-[#E6D9A8]";
const LABEL = "font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground";

const LEVELS = [
  { key: "associate", label: "Associate", factor: 1 },
  { key: "professional", label: "Professional", factor: 1.6 },
  { key: "principal", label: "Principal", factor: 2.4 },
] as const;

const SEATS = [
  { key: "single", name: "Single sitting", note: "one attempt · results in 48 h", base: 149 },
  {
    key: "retake",
    name: "Sitting + retake",
    note: "second attempt within 60 days",
    base: 209,
    tag: "Most chosen",
  },
  { key: "proctored", name: "Proctored at home", note: "live proctor · any weekday", base: 189 },
  { key: "bundle", name: "Prep + sitting", note: "6 mock exams · 40 h labs", base: 289 },
  { key: "team", name: "Team of five", note: "five seats · one invoice", base: 649 },
] as const;

const COUPONS = [
  { code: "WINTER15", label: "15% off", apply: (v: number) => v * 0.15 },
  { code: "ALUMNI40", label: "$40 off", apply: () => 40 },
  { code: "STUDENT", label: "30% off", apply: (v: number) => v * 0.3 },
] as const;

type Level = (typeof LEVELS)[number]["key"];
type Seat = (typeof SEATS)[number]["key"];
type Coupon = (typeof COUPONS)[number]["code"];

const price = (base: number, level: Level) =>
  Math.round(base * (LEVELS.find((l) => l.key === level)?.factor ?? 1));
const money = (v: number) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Counts from the last value to the new one. Starts on the target, so the first paint is final. */
function useTween(target: number, ms = 520) {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = target;
      setValue(target);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = 1 - (1 - k) ** 3;
      const v = start + (target - start) * e;
      from.current = v;
      setValue(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

function Window({
  title,
  children,
  className,
  style,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <section
      className={cn(
        "drape-enter flex min-w-0 flex-col rounded-[var(--radius-lg)] border bg-card shadow-[0_24px_48px_-24px_rgba(0,0,0,0.55)]",
        className,
      )}
      style={style}
    >
      <div className="flex items-center gap-1.5 border-b px-3.5 py-2.5">
        <span className="size-2 rounded-full bg-[#E5624F]" />
        <span className="size-2 rounded-full bg-[#E2B54A]" />
        <span className="size-2 rounded-full bg-[#5FB36B]" />
      </div>
      <div className="flex flex-1 flex-col p-5 @3xl:p-6">
        <h2 className="font-heading text-xl font-medium tracking-tight">{title}</h2>
        {children}
      </div>
    </section>
  );
}

function Row({ k, v, sub, flash }: { k: string; v: string; sub?: string; flash?: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,7.5rem)_1fr] gap-3 py-2">
      <dt className={LABEL}>{k}</dt>
      <dd
        key={flash}
        className={cn(
          "-mx-1 rounded-[3px] px-1 font-mono text-[12px] tracking-[0.06em]",
          flash && "brass-flash",
        )}
      >
        <span className="block text-foreground uppercase">{v}</span>
        {sub ? <span className="block text-[11px] text-muted-foreground">{sub}</span> : null}
      </dd>
    </div>
  );
}

export function BrassShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [level, setLevel] = useState<Level>("professional");
  const [seat, setSeat] = useState<Seat>("retake");
  const [coupon, setCoupon] = useState<Coupon | null>(null);

  const seatInfo = SEATS.find((s) => s.key === seat) ?? SEATS[0];
  const levelInfo = LEVELS.find((l) => l.key === level) ?? LEVELS[0];
  const subtotal = price(seatInfo.base, level);
  const c = COUPONS.find((x) => x.code === coupon);
  const discount = c ? Math.round(c.apply(subtotal) * 100) / 100 : 0;
  const fee = 12;
  const total = Math.max(0, subtotal - discount + fee);

  const shownSubtotal = useTween(subtotal);
  const shownDiscount = useTween(discount);
  const shownTotal = useTween(total);

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="brass-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto">
        <div className="mx-auto grid max-w-[58rem] gap-4 px-4 py-6 @2xl:grid-cols-2 @2xl:px-6 @3xl:gap-6 @3xl:py-8">
          <Window title="Choose your exam">
            <p className={cn(LABEL, "mt-5")}>01 / Exam level</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {LEVELS.map((l) => (
                <button
                  key={l.key}
                  type="button"
                  aria-pressed={level === l.key}
                  onClick={() => setLevel(l.key)}
                  className={cn(
                    "drape-press brass-ring h-9 min-w-fit flex-1 rounded-[3px] border px-3 font-mono text-[11px] tracking-[0.1em] uppercase",
                    level === l.key
                      ? "border-transparent bg-primary text-primary-foreground"
                      : "bg-background/40 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <p className={cn(LABEL, "mt-6")}>02 / Seat</p>
            <ul className="mt-1.5 grid">
              {SEATS.map((s) => {
                const on = s.key === seat;
                return (
                  <li key={s.key}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSeat(s.key)}
                      className={cn(
                        "brass-ring -mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-3 rounded-[3px] border px-2 py-2.5 text-left",
                        on ? GOLD : "border-transparent hover:bg-foreground/[0.04]",
                        on && "bg-[#8A6F1F]/[0.06] dark:bg-[#E6D9A8]/[0.05]",
                      )}
                    >
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2 text-[15px] font-medium">
                          {s.name}
                          {"tag" in s ? (
                            <span className="rounded-[2px] bg-primary px-1.5 py-px font-mono text-[11px] tracking-[0.08em] text-primary-foreground uppercase">
                              {s.tag}
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
                          {s.note}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-[3px] border px-2.5 py-1.5 font-mono text-[12px] tracking-[0.08em] tabular-nums",
                          on
                            ? "border-transparent bg-primary text-primary-foreground"
                            : "bg-background/40",
                        )}
                      >
                        ${price(s.base, level)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-auto pt-5 font-mono text-[11px] tracking-[0.06em] text-muted-foreground">
              Prices in USD · tax shown at review
            </p>
          </Window>

          <Window title="Review your order" style={at(1)}>
            <dl className="mt-4 divide-y">
              <Row
                k="Credential"
                v={`Systems ${levelInfo.label}`}
                sub="Guildmark Board"
                flash={level}
              />
              <Row k="Seat" v={seatInfo.name} sub={seatInfo.note} flash={seat} />
              <Row k="Window" v="Jan 12 – Feb 9, 2027" sub="book a slot after payment" />
              <div className="grid grid-cols-[minmax(0,7.5rem)_1fr] gap-3 py-2">
                <dt className={LABEL}>Subtotal</dt>
                <dd className="font-mono text-[12px] tracking-[0.06em] tabular-nums">
                  {money(shownSubtotal)}
                </dd>
              </div>
              {coupon ? (
                <div
                  key={coupon}
                  className="brass-in grid grid-cols-[minmax(0,7.5rem)_1fr] gap-3 py-2"
                >
                  <dt className={LABEL}>Discount</dt>
                  <dd className="font-mono text-[12px] tracking-[0.06em] text-[#2E7D4F] tabular-nums dark:text-[#9FD8A8]">
                    −{money(shownDiscount)} · {coupon}
                  </dd>
                </div>
              ) : null}
              <div className="grid grid-cols-[minmax(0,7.5rem)_1fr] gap-3 py-2">
                <dt className={LABEL}>Booking fee</dt>
                <dd className="font-mono text-[12px] tracking-[0.06em] tabular-nums">
                  {money(fee)}
                </dd>
              </div>
            </dl>

            <div className="mt-3 flex items-end justify-between gap-3 border-t pt-4">
              <span className={LABEL}>Total</span>
              <span className="font-heading text-3xl font-medium tracking-tight tabular-nums">
                {money(shownTotal)}
              </span>
            </div>

            <p className={cn(LABEL, "mt-5")}>Codes</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {COUPONS.map((x) => {
                const on = coupon === x.code;
                return (
                  <button
                    key={x.code}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setCoupon(on ? null : x.code)}
                    className={cn(
                      "drape-press brass-ring inline-flex h-8 items-center gap-1.5 rounded-[3px] border px-2.5 font-mono text-[11px] tracking-[0.12em] uppercase",
                      on
                        ? "border-transparent bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {on ? <Check className="size-3" /> : null}
                    {x.code}
                    <span className={on ? "opacity-80" : "text-muted-foreground"}>{x.label}</span>
                    {on ? <X className="size-3" aria-label="Remove code" /> : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-auto pt-6">
              <ActionButton
                toast={`Seat reserved · ${money(total)} paid`}
                done="Seat reserved"
                className="h-11 w-full rounded-[3px] font-mono text-[12px] tracking-[0.16em] uppercase"
              >
                Pay {money(total)}
              </ActionButton>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
                Paying accepts the candidate agreement. Full refund until 72 h before your slot.
              </p>
            </div>
          </Window>
        </div>
      </div>
    </div>
  );
}
