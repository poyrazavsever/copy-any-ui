"use client";

import { Check } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./charity.module.css";

const parts: [number, string][] = [
  [12, "Pump seals, one full set"],
  [45, "Ten metres of rising pipe"],
  [90, "A new oak lid, hinged"],
  [180, "Two menders for a day"],
  [320, "Rope, bucket and winch bearings"],
  [500, "A whole well, cleaned and tested"],
];
const MAX = 500;
/** The slider moves in even steps while the money grows faster towards the end. */
const toSum = (v: number) =>
  v >= 100 ? MAX : Math.max(5, Math.round((MAX * (v / 100) ** 1.9) / 5) * 5);
const toStep = (sum: number) => Math.round(100 * (Math.min(MAX, sum) / MAX) ** (1 / 1.9));

const TOP = 116;
const FLOOR = 520;
const W = 220;

/** Stones of the shaft wall, laid once. */
const stones = Array.from({ length: 14 }, (_, r) => {
  const cut = r % 2 ? 34 : 20;
  return [
    { x: 0, w: cut, y: 90 + r * 34 },
    { x: cut + 3, w: 53 - cut, y: 90 + r * 34 },
  ];
}).flat();

export function Give() {
  const [step, setStep] = useState(toStep(45));
  const [thanks, setThanks] = useState(0);
  const [monthly, setMonthly] = useState(false);
  const surface = useRef<SVGPathElement>(null);
  const back = useRef<SVGPathElement>(null);
  const bucket = useRef<SVGGElement>(null);
  const rope = useRef<SVGPathElement>(null);
  const water = useRef({ level: 0.1, v: 0, slosh: 0, raf: 0, last: 0, goal: 0.1 });
  const wake = useRef<() => void>(() => {});
  const sum = toSum(step);

  /** The level follows on a spring; moving it stirs waves that die down again. */
  useEffect(() => {
    const m = water.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (now: number) => {
      const y = FLOOR - m.level * (FLOOR - TOP - 40);
      const wave = (k: number, shift: number, lift: number) => {
        let d = `M0 ${FLOOR + 40}V${y.toFixed(1)}`;
        for (let x = 0; x <= W; x += 11)
          d += `L${x} ${(y + lift + Math.sin(x * k + now * 0.005 + shift) * m.slosh).toFixed(1)}`;
        return `${d}V${FLOOR + 40}Z`;
      };
      surface.current?.setAttribute("d", wave(0.045, 0, 3));
      back.current?.setAttribute("d", wave(0.034, 2, -4));
      const by = y - 32 + Math.sin(now * 0.005 + 5) * m.slosh * 0.8;
      bucket.current?.setAttribute(
        "transform",
        `translate(${W / 2} ${by.toFixed(1)}) rotate(${(Math.sin(now * 0.004) * m.slosh * 0.9).toFixed(2)})`,
      );
      rope.current?.setAttribute("d", `M${W / 2} 40V${(by - 34).toFixed(1)}`);
    };
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - m.last) / 1000);
      m.last = now;
      m.v += ((m.goal - m.level) * 34 - m.v * 7.5) * dt;
      m.level += m.v * dt;
      m.slosh = Math.min(11, m.slosh * (1 - 1.1 * dt) + Math.abs(m.v) * 26 * dt);
      draw(now);
      const rest = Math.abs(m.goal - m.level) < 0.0006 && Math.abs(m.v) < 0.001 && m.slosh < 0.12;
      if (rest) {
        m.slosh = 0;
        draw(now);
      }
      m.raf = rest ? 0 : requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (calm) {
        m.level = m.goal;
        draw(0);
      } else if (!m.raf) {
        m.last = performance.now();
        m.raf = requestAnimationFrame(tick);
      }
    };
    wake.current();
    return () => {
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, []);

  useEffect(() => {
    water.current.goal = 0.06 + 0.94 * (step / 100);
    wake.current();
  }, [step]);

  /** Village cards hand over the sum they need. */
  useEffect(() => {
    const take = (e: Event) => {
      setThanks(0);
      setStep(toStep((e as CustomEvent<number>).detail));
    };
    addEventListener("wellmend:give", take);
    return () => removeEventListener("wellmend:give", take);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setThanks(sum);
  };

  return (
    <section className={s.give} id="give" aria-labelledby="give-title">
      <div className={s.giveText}>
        <h2 id="give-title">Fill it up a little</h2>
        <form onSubmit={submit}>
          <output className={s.sum} htmlFor="give-sum">
            £{sum}
            {monthly && <small>a month</small>}
          </output>
          <input
            id="give-sum"
            type="range"
            min={0}
            max={100}
            value={step}
            aria-label="Amount to give"
            aria-valuetext={`£${sum}`}
            style={{ "--at": `${step}%` } as React.CSSProperties}
            onChange={(e) => {
              setThanks(0);
              setStep(Number(e.target.value));
            }}
          />
          <ul>
            {parts.map(([cost, what]) => (
              <li key={cost}>
                <button
                  type="button"
                  data-on={sum >= cost || undefined}
                  aria-pressed={sum >= cost}
                  onClick={() => {
                    setThanks(0);
                    setStep(toStep(cost));
                  }}
                >
                  <i>{sum >= cost && <Check />}</i>
                  {what}
                  <b>£{cost}</b>
                </button>
              </li>
            ))}
          </ul>
          <div className={s.giveEnd}>
            <button type="submit" className={s.dark}>
              Give £{sum}
            </button>
            <label>
              <input type="checkbox" checked={monthly} onChange={() => setMonthly((m) => !m)} />
              Every month
            </label>
          </div>
          <p role="status" className={s.thanks}>
            {thanks > 0 &&
              `Thank you. £${thanks} is on the bench, and we will write when it goes down a well.`}
          </p>
        </form>
      </div>

      <svg
        viewBox="-70 0 360 560"
        className={s.well}
        role="img"
        aria-label={`A well, ${step} percent full`}
      >
        <defs>
          <clipPath id="shaft">
            <path d={`M0 84H${W}V${FLOOR}q0 40-40 40H40q-40 0-40-40Z`} />
          </clipPath>
        </defs>
        <g clipPath="url(#shaft)">
          <path className={s.hollow} d={`M0 84H${W}V560H0Z`} />
          <path ref={rope} className={s.rope} d={`M${W / 2} 40V400`} />
          <path ref={back} className={s.waterBack} d={`M0 560V478H${W}V560Z`} />
          <g ref={bucket} transform={`translate(${W / 2} 448)`}>
            <path className={s.bail} d="M-27-12C-27-46 27-46 27-12" />
            <path className={s.pail} d="M-30-12h60l-8 50h-44z" />
            <path className={s.hoop} d="M-28.5 0h57M-24.5 26h49" />
          </g>
          <path ref={surface} className={s.water} d={`M0 560V480H${W}V560Z`} />
        </g>
        {[-62, W + 6].map((side) => (
          <g key={side} transform={`translate(${side} 0)`} className={s.stones}>
            {stones.map((b) => (
              <rect key={`${b.x}-${b.y}`} x={b.x} y={b.y} width={b.w} height="30" rx="6" />
            ))}
          </g>
        ))}
        <path className={s.beam} d={`M-22 92V26M${W + 22} 92V26M-40 26H${W + 40}`} />
        <circle className={s.wheel} cx={W / 2} cy="36" r="17" />
        <circle className={s.hub} cx={W / 2} cy="36" r="4" />
      </svg>
    </section>
  );
}
