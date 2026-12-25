"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./fintech.module.css";

const accounts = [
  {
    name: "Shared",
    text: "Two to six people on one balance, each with a card and a name on every payment.",
    price: "€3 a month for all of you",
    art: <Flower />,
  },
  {
    name: "Personal",
    text: "One account, one card and a savings pot at 2.1%. Send your passport, get your number.",
    price: "Free, card included",
    art: <Path />,
  },
  {
    name: "Business",
    text: "Receipts stick to payments and VAT is set aside as invoices come in.",
    price: "€9 a month, first two free",
    art: <Lines />,
  },
  {
    name: "Under 18",
    text: "Their own card with a ceiling you set. They see what is left, you see that it is fine.",
    price: "Free until their birthday",
    art: <Ceiling />,
  },
];

export function Accounts() {
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const read = () =>
      setEdge({
        start: el.scrollLeft < 8,
        end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8,
      });
    read();
    el.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      el.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const go = (by: number) => {
    const el = rail.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: by * (first.offsetWidth + 24), behavior: still ? "auto" : "smooth" });
  };

  return (
    <section className={s.accounts} id="accounts" aria-labelledby="accounts-title">
      <div className={s.accountsHead}>
        <h2 id="accounts-title">Four accounts, one app to look at them</h2>
        <div className={s.arrows}>
          <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous">
            <ArrowLeft aria-hidden="true" />
          </button>
          <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Next">
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling row needs focus to be scrolled with the arrow keys */}
      <ul className={s.rail} ref={rail} tabIndex={0} aria-label="Accounts">
        {accounts.map((a) => (
          <li key={a.name}>
            <h3>{a.name}</h3>
            <p>{a.text}</p>
            {a.art}
            <p className={s.cost}>{a.price}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MiniCard({ x, y, lime }: { x: number; y: number; lime?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className={lime ? s.limeFill : s.violetFill} width="38" height="56" rx="6" />
      <path className={s.chip} d="M24 8h8v8h-8zM28 8v8M24 12h8" />
    </g>
  );
}

function Flower() {
  return (
    <svg viewBox="0 0 240 190" aria-hidden="true">
      <g className={s.flower}>
        {[0, 60, 120, 180, 240, 300].map((a, i) => (
          <g key={a} transform={`rotate(${a} 120 95)`}>
            <MiniCard x={101} y={6} lime={i % 2 === 0} />
          </g>
        ))}
      </g>
    </svg>
  );
}

function Path() {
  return (
    <svg viewBox="0 0 240 190" aria-hidden="true">
      <circle className={s.pale} cx="36" cy="95" r="29" />
      <g className={s.line}>
        <circle cx="36" cy="87" r="7" />
        <path d="M22 109q3-10 14-10t14 10" />
        <path d="M66 97h16v36h44v-14" />
      </g>
      <path className={s.dots} d="M126 71V58h22v39h16" />
      <circle className={s.stop} cx="126" cy="77" r="7" />
      <circle className={s.stop} data-now cx="126" cy="96" r="7" />
      <circle className={s.stop} cx="126" cy="115" r="7" />
      <rect className={s.limeFill} x="166" y="69" width="74" height="52" rx="6" />
      <path className={s.chip} d="M221 102h11v11h-11zM226.500 102v11M221 107.500h11" />
    </svg>
  );
}

function Lines() {
  const rows = [
    [90, 40, 30],
    [42, 12, 18, 60, 20],
    [26, 70, 12, 36],
    [58, 44, 40],
    [32, 14, 14, 30, 48],
    [78, 12, 50],
  ];
  return (
    <svg viewBox="0 0 240 190" aria-hidden="true">
      {rows.map((row, y) => {
        let x = 26;
        return row.map((w, i) => {
          const at = x;
          x += w + 7;
          const kind = w < 16 ? s.limeFill : (i + y) % 3 === 0 ? s.violetFill : s.violetPale;
          return (
            <rect
              key={`${row.join("-")}-${at}`}
              className={kind}
              x={at}
              y={30 + y * 23}
              width={w}
              height="12"
              rx="6"
            />
          );
        });
      })}
    </svg>
  );
}

function Ceiling() {
  const heights = [2, 4, 3, 5, 4, 5];
  return (
    <svg viewBox="0 0 240 190" aria-hidden="true">
      <path className={s.dots} d="M20 42h200" />
      {heights.map((h, at) => {
        const x = 45 + at * 26;
        return [0, 1, 2, 3, 4]
          .slice(0, h)
          .map((y) => (
            <rect
              key={`${x}-${y}`}
              className={y === h - 1 ? s.limeFill : s.violetFill}
              x={x}
              y={148 - y * 24}
              width="22"
              height="22"
            />
          ));
      })}
    </svg>
  );
}
