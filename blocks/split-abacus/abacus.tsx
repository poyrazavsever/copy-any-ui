"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef } from "react";
import { makeKnock, makeRods, type Rods } from "./beads";
import s from "./split-abacus.module.css";
import { answer, beadsOf, type Currency, type Expense, money, people, ROD, shares } from "./sums";

const text = (cents: number, currency: Currency, bare: boolean) =>
  bare ? money(cents, currency).replace(/[^\d.,]/g, "") : money(cents, currency);

/** A sum that counts to its new value; the last figure is always the exact one. */
export function Count({
  cents,
  currency,
  bare = false,
}: {
  cents: number;
  currency: Currency;
  /** Leaves the sign of the currency out. */
  bare?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  const shown = useRef(cents);
  useEffect(() => {
    const el = ref.current;
    const write = (n: number) => text(n, currency, bare);
    if (!el) return;
    const from = shown.current;
    if (from === cents || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = cents;
      el.textContent = write(cents);
      return;
    }
    const start = performance.now();
    let frame = requestAnimationFrame(function run(now) {
      const t = Math.min(1, (now - start) / 380);
      shown.current = Math.round(from + (cents - from) * (1 - (1 - t) ** 3));
      el.textContent = write(shown.current);
      if (t < 1) frame = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(frame);
  }, [cents, currency, bare]);
  /* The text belongs to the effect after the first render. */
  const first = useRef(text(cents, currency, bare));
  return <span ref={ref}>{first.current}</span>;
}

export function Abacus({
  expense,
  currency,
  sound,
  slide,
  flip,
}: {
  expense: Expense;
  currency: Currency;
  sound: boolean;
  slide: (beads: number[], fresh: boolean) => void;
  flip: (person: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const rods = useRef<Rods | null>(null);
  const knock = useRef<ReturnType<typeof makeKnock> | null>(null);
  const beads = beadsOf(expense);
  const owed = shares(expense);
  const all = beads.reduce((a, b) => a + b, 0);
  const now = useRef({ beads, expense, slide });
  now.current = { beads, expense, slide };
  const drag = useRef<{ person: number; slip: number; base: number[]; moved: boolean } | null>(
    null,
  );

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    knock.current = makeKnock();
    const r = makeRods(el, {
      click: (f, side) => knock.current?.hit(f, side),
      wish: (person, count) => {
        const d = drag.current;
        if (!d) return;
        const next = answer(d.base, now.current.expense.inn, person, count);
        if (next.join() === now.current.beads.join()) return;
        now.current.slide(next, !d.moved);
        d.moved = true;
      },
    });
    rods.current = r;
    r.set(now.current.beads, true);
    r.measure();
    const watch = new ResizeObserver(() => r.measure());
    watch.observe(el);
    const seen = () => (document.hidden ? r.stop() : r.wake());
    document.addEventListener("visibilitychange", seen);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", seen);
      r.stop();
      knock.current?.stop();
    };
  }, []);

  const key = beads.join();
  useEffect(() => {
    rods.current?.set(key.split(",").map(Number));
  }, [key]);

  useEffect(() => {
    if (sound) knock.current?.on();
    else knock.current?.off();
  }, [sound]);

  const down = (person: number) => (e: PointerEvent<HTMLDivElement>) => {
    if (e.button || !expense.inn[person] || drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const got = rods.current?.grab(person, e.clientX);
    if (got) drag.current = { person, slip: got.slip, base: beads, moved: false };
  };
  const up = () => {
    if (drag.current) rods.current?.drop(drag.current.person);
    drag.current = null;
  };
  const keys = (person: number) => (e: KeyboardEvent) => {
    const to: Record<string, number> = {
      ArrowRight: beads[person] + 1,
      ArrowUp: beads[person] + 1,
      ArrowLeft: beads[person] - 1,
      ArrowDown: beads[person] - 1,
      Home: 0,
      End: ROD,
    };
    if (!(e.key in to) || !expense.inn[person]) return;
    e.preventDefault();
    const next = answer(beads, expense.inn, person, to[e.key]);
    if (next.join() !== beads.join()) slide(next, true);
  };

  return (
    <div ref={root} className={s.abacus}>
      <div className={s.frame} aria-hidden="true" />
      {people.map((name, p) => (
        <div key={name} className={s.row} data-person={p} data-out={!expense.inn[p] || undefined}>
          <button
            type="button"
            className={s.name}
            aria-pressed={expense.inn[p]}
            aria-label={`${name} takes part`}
            onClick={() => flip(p)}
          >
            <i aria-hidden="true">{name[0]}</i>
            <span>{name}</span>
          </button>
          <div
            className={s.rod}
            data-rod={p}
            role="slider"
            tabIndex={expense.inn[p] ? 0 : -1}
            aria-label={`Share of ${name}`}
            aria-valuemin={0}
            aria-valuemax={ROD}
            aria-valuenow={beads[p]}
            aria-valuetext={`${beads[p]} of ${all} beads, ${money(owed[p], currency)}`}
            aria-disabled={!expense.inn[p]}
            onKeyDown={keys(p)}
            onPointerDown={down(p)}
            onPointerMove={(e) => {
              const d = drag.current;
              if (d) rods.current?.drag(d.person, e.clientX, d.slip);
            }}
            onPointerUp={up}
            onPointerCancel={up}
          >
            {Array.from({ length: ROD }, (_, i) => (
              <b
                // biome-ignore lint/suspicious/noArrayIndexKey: ten beads that never change places
                key={i}
                data-bead={i}
                style={{
                  transform:
                    i < ROD - beads[p]
                      ? `translateX(${i * 100}%)`
                      : `translateX(calc(100cqi - ${ROD - i} * var(--bead)))`,
                }}
              />
            ))}
          </div>
          <p className={s.sum}>
            {expense.inn[p] ? <Count cents={owed[p]} currency={currency} /> : "Not in"}
          </p>
        </div>
      ))}
    </div>
  );
}
