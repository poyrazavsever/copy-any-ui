"use client";

import { Check } from "lucide-react";
import { useEffect, useRef } from "react";
import { Count } from "./abacus";
import s from "./split-abacus.module.css";
import { type Currency, money, type Payment, people } from "./sums";

type Knot = { from: number; to: number };
type Thread = {
  want: Knot | null;
  deep: number;
  a: number;
  b: number;
  sag: number;
  /** The peg of the person it is owed to. */
  home: number;
  va: number;
  vb: number;
  vs: number;
};

const peg = (person: number) => person * 20 + 10;
const MANY = people.length - 1;

/** How deep each thread hangs: short ones above, long ones below, never two at one height. */
function depths(knots: (Knot | null)[]): number[] {
  const far = (i: number) => {
    const k = knots[i];
    return k ? Math.abs(k.from - k.to) : 9;
  };
  const order = knots.map((_, i) => i).sort((a, b) => far(a) - far(b) || a - b);
  return knots.map((_, i) => 40 + order.indexOf(i) * 40);
}

/** Gives every payment a thread: the same pair keeps its own, the others are tied again. */
function assign(before: (Knot | null)[], list: Payment[]): (Payment | null)[] {
  const out: (Payment | null)[] = new Array(MANY).fill(null);
  const rest = [...list];
  before.forEach((k, i) => {
    const at = k ? rest.findIndex((p) => p.from === k.from && p.to === k.to) : -1;
    if (at >= 0) out[i] = rest.splice(at, 1)[0];
  });
  for (let i = 0; i < MANY && rest.length; i++)
    if (!out[i] && before[i]) out[i] = rest.shift() as Payment;
  for (let i = 0; i < MANY && rest.length; i++) if (!out[i]) out[i] = rest.shift() as Payment;
  return out;
}

const shape = (a: number, b: number, sag: number) =>
  `M${a.toFixed(3)} 0C${(a + (b - a) * 0.12).toFixed(3)} ${(sag * 1.333).toFixed(2)} ${(b - (b - a) * 0.12).toFixed(3)} ${(sag * 1.333).toFixed(2)} ${b.toFixed(3)} 0`;

export function Threads({
  list,
  balance,
  currency,
  pay,
}: {
  list: Payment[];
  balance: number[];
  currency: Currency;
  pay: (p: Payment) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const kept = useRef<(Knot | null)[]>([]);
  const slots = assign(kept.current, list);
  kept.current = slots.map((p) => p && { from: p.from, to: p.to });
  const deep = depths(slots);
  const threads = useRef<Thread[]>([]);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const paths = [...el.querySelectorAll<SVGPathElement>("[data-thread]")];
    const tags = [...el.querySelectorAll<HTMLElement>("[data-tag]")];
    let frame = 0;
    let then = 0;
    const draw = () =>
      threads.current.forEach((t, i) => {
        paths[i].setAttribute("d", shape(t.a, t.b, t.sag));
        tags[i].style.left = `${((t.a + t.b) / 2).toFixed(3)}%`;
        tags[i].style.top = `${t.sag.toFixed(2)}px`;
      });
    const spring = (x: number, v: number, to: number, k: number, c: number, dt: number) => {
      const nv = v + ((to - x) * k - v * c) * dt;
      return [x + nv * dt, nv];
    };
    const tick = (now: number) => {
      let dt = Math.min(0.04, (now - then) / 1000);
      then = now;
      let busy = dt <= 0;
      while (dt > 0) {
        const h = Math.min(dt, 0.008);
        dt -= h;
        for (const t of threads.current) {
          const to = t.want;
          /* A paid thread is wound in by the one who was owed. */
          const [a, b, sag] = to ? [peg(to.from), peg(to.to), t.deep] : [t.home, t.home, 0];
          [t.a, t.va] = spring(t.a, t.va, a, 150, 19, h);
          [t.b, t.vb] = spring(t.b, t.vb, b, 110, 16, h);
          /* The thread hangs like a string: it swings longer than its ends travel. */
          [t.sag, t.vs] = spring(t.sag, t.vs, sag, 130, 9, h);
          if (
            Math.abs(t.a - a) + Math.abs(t.b - b) > 0.01 ||
            Math.abs(t.sag - sag) > 0.05 ||
            Math.abs(t.vs) > 0.5
          )
            busy = true;
        }
      }
      draw();
      frame = busy ? requestAnimationFrame(tick) : 0;
    };
    wake.current = () => {
      if (calm.matches) {
        for (const t of threads.current)
          if (t.want) Object.assign(t, { a: peg(t.want.from), b: peg(t.want.to), sag: t.deep });
        draw();
        return;
      }
      if (frame) return;
      then = performance.now();
      frame = requestAnimationFrame(tick);
    };
    return () => cancelAnimationFrame(frame);
  }, []);

  const key = slots.map((p) => (p ? `${p.from}>${p.to}` : "")).join();
  useEffect(() => {
    const wants = key.split(",").map((k) => {
      if (!k) return null;
      const [from, to] = k.split(">").map(Number);
      return { from, to };
    });
    const down = depths(wants);
    if (!threads.current.length) {
      threads.current = wants.map((w, i) => ({
        want: w,
        deep: down[i],
        home: w ? peg(w.to) : 50,
        a: w ? peg(w.from) : 50,
        b: w ? peg(w.to) : 50,
        sag: w ? down[i] : 0,
        va: 0,
        vb: 0,
        vs: 0,
      }));
      return;
    }
    wants.forEach((w, i) => {
      const t = threads.current[i];
      if (w && !t.want) Object.assign(t, { a: peg(w.from), b: peg(w.from), sag: 0, vs: 0 });
      t.want = w;
      t.deep = down[i];
      if (w) t.home = peg(w.to);
    });
    wake.current();
  }, [key]);

  return (
    <div className={s.threads} ref={root}>
      <ul className={s.pegs}>
        {people.map((name, p) => (
          <li key={name} data-person={p}>
            <span>{name}</span>
            <b data-up={balance[p] > 0 || undefined}>
              {balance[p] === 0 ? (
                "Even"
              ) : (
                <>
                  <span className={s.hide}>{balance[p] > 0 ? "gets back " : "owes "}</span>
                  <i aria-hidden="true">{balance[p] > 0 ? "+" : "−"}</i>
                  <Count cents={Math.abs(balance[p])} currency={currency} bare />
                </>
              )}
            </b>
          </li>
        ))}
      </ul>
      <div className={s.hang}>
        <svg viewBox="0 0 100 180" preserveAspectRatio="none" aria-hidden="true">
          {slots.map((p, i) => (
            <path
              // biome-ignore lint/suspicious/noArrayIndexKey: a thread is its place in the row
              key={i}
              data-thread={i}
              data-person={p?.from ?? 0}
              data-gone={!p || undefined}
              d={p ? shape(peg(p.from), peg(p.to), deep[i]) : "M50 0"}
            />
          ))}
        </svg>
        {slots.map((p, i) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: a thread is its place in the row
            key={i}
            type="button"
            className={s.tag}
            data-tag={i}
            data-person={p?.from ?? 0}
            data-gone={!p || undefined}
            disabled={!p}
            style={
              p ? { left: `${(peg(p.from) + peg(p.to)) / 2}%`, top: `${deep[i]}px` } : undefined
            }
            aria-label={
              p
                ? `${people[p.from]} pays ${people[p.to]} ${money(p.cents, currency)}. Mark as paid`
                : undefined
            }
            onClick={() => p && pay(p)}
          >
            {p && <Count cents={p.cents} currency={currency} />}
            <Check aria-hidden="true" />
          </button>
        ))}
        {!list.length && <p className={s.done}>Everybody is even. Where to next?</p>}
      </div>
    </div>
  );
}
