"use client";

import { useEffect, useRef } from "react";
import s from "./loan-calculator.module.css";

/** Monthly payment of an annuity loan. `rate` is yearly. */
export function payment(loan: number, rate: number, years: number) {
  const r = rate / 12;
  const n = years * 12;
  return r === 0 ? loan / n : (loan * r) / (1 - (1 + r) ** -n);
}

const W = 600;
const H = 150;
const steps = 48;

/**
 * Every payment of the loan, side by side. Width is the term, height is the payment, and the curve
 * splits it: below is what pays the house off, above is interest. The principal part of month k is
 * payment * (1 + r)^(k - 1 - n).
 */
function shape(monthly: number, years: number, longest: number, rate: number) {
  const width = (W * years) / longest;
  // Heights are eased so a small loan still reads; the split inside the shape stays exact.
  const height = (H * monthly) / (monthly + 1500);
  const n = years * 12;
  const line: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const share = (1 + rate / 12) ** ((n - 1) * (i / steps) - n);
    line.push(`${((width * i) / steps).toFixed(2)} ${(H - height * share).toFixed(2)}`);
  }
  const top = (H - height).toFixed(2);
  return {
    principal: `M0 ${H}L${line.join("L")}L${width.toFixed(2)} ${H}Z`,
    interest: `M0 ${top}L${line.join("L")}L${width.toFixed(2)} ${top}Z`,
  };
}

export function Amortisation({
  loan,
  rate,
  years,
  longest,
}: {
  loan: number;
  rate: number;
  years: number;
  longest: number;
}) {
  const principal = useRef<SVGPathElement>(null);
  const interest = useRef<SVGPathElement>(null);
  const now = useRef<{ loan: number; years: number; dLoan: number; dYears: number } | null>(null);

  useEffect(() => {
    const paint = (l: number, y: number) => {
      const d = shape(payment(l, rate, y), y, longest, rate);
      principal.current?.setAttribute("d", d.principal);
      interest.current?.setAttribute("d", d.interest);
    };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The first time the shape grows out from today, like the loan does.
    now.current ??= { loan, years: still ? years : 0.5, dLoan: 0, dYears: 0 };
    const m = now.current;
    if (still) {
      m.loan = loan;
      m.years = years;
      return paint(loan, years);
    }
    let frame = 0;
    let before = performance.now();
    const tick = (time: number) => {
      const dt = Math.min(0.032, (time - before) / 1000) / 2;
      before = time;
      for (let i = 0; i < 2; i++) {
        m.dLoan += ((loan - m.loan) * 150 - m.dLoan * 21) * dt;
        m.loan += m.dLoan * dt;
        m.dYears += ((years - m.years) * 150 - m.dYears * 21) * dt;
        m.years += m.dYears * dt;
      }
      const done =
        Math.abs(loan - m.loan) < 20 &&
        Math.abs(years - m.years) < 0.004 &&
        Math.abs(m.dYears) < 0.02;
      paint(done ? loan : Math.max(1, m.loan), done ? years : Math.max(0.2, m.years));
      if (done) Object.assign(m, { loan, years, dLoan: 0, dYears: 0 });
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [loan, rate, years, longest]);

  return (
    <svg
      className={s.chart}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="loan-calculator-hatch"
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="9" height="9" className={s.hatchBg} />
          <rect width="2.4" height="9" className={s.hatchLine} />
        </pattern>
      </defs>
      <path ref={interest} fill="url(#loan-calculator-hatch)" />
      <path ref={principal} className={s.principal} />
    </svg>
  );
}
