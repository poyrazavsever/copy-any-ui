"use client";

import { Check, Minus } from "lucide-react";
import { type CSSProperties, memo, type ReactNode, useEffect, useRef, useState } from "react";
import { Craft, Still } from "./craft";
import { bill, callsAt, cheapest, groups, lastStep, money, number, perPlan, plans } from "./plans";
import s from "./pricing-flight.module.css";
import { Sky } from "./sky";

const firstStep = 257;
const start = { "--f": firstStep / lastStep } as CSSProperties;

function Cell({ value }: { value: string | boolean }) {
  if (typeof value === "string") return value;
  return value ? (
    <>
      <span className={s.tick}>
        <Check aria-hidden="true" />
      </span>
      <span className={s.srOnly}>Yes</span>
    </>
  ) : (
    <>
      <Minus className={s.none} aria-hidden="true" />
      <span className={s.srOnly}>No</span>
    </>
  );
}

/** The fixed part of the table. It only changes when another plan lights up. */
const Rows = memo(function Rows({ plan }: { plan: number }) {
  return groups.map((g) => (
    <tbody key={g.name}>
      <tr className={s.group}>
        <th scope="rowgroup">{g.name}</th>
        {plans.map((p, i) => (
          <td key={p.name} data-on={plan === i || undefined} />
        ))}
      </tr>
      {g.rows.map((r) => (
        <tr key={r.name}>
          <th scope="row">
            {r.name}
            {r.note && <small>{r.note}</small>}
          </th>
          {plans.map((p, i) => (
            <td key={p.name} data-on={plan === i || undefined}>
              <Cell value={r.cells[i]} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  ));
});

export function Flight({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(firstStep);
  const [picked, setPicked] = useState<number | null>(null);
  const head = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const goal = useRef(firstStep / lastStep);
  const wake = useRef<(() => void) | null>(null);

  const calls = callsAt(step);
  const plan = cheapest(calls);
  const now = plans[plan];
  const total = money(bill(now, calls)?.total ?? 0);

  // Sky, machine and thumb share one number, --f. It trails the slider a little, like a thing with weight.
  useEffect(() => {
    const el = head.current;
    const rail = track.current;
    if (!el || !rail) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let f = goal.current;
    let v = 0;
    let lean = 0;
    let frame = 0;
    let last = 0;
    const show = () => {
      // Set on the two parts that move, so the table below is left alone.
      for (const part of [el, rail]) part.style.setProperty("--f", f.toFixed(4));
      if (tilt.current) tilt.current.style.transform = `rotate(${lean.toFixed(2)}deg)`;
    };
    const tick = (time: number) => {
      let left = Math.min((time - last) / 1000, 0.05);
      last = time;
      while (left > 0) {
        const dt = Math.min(left, 1 / 120);
        left -= dt;
        v += ((goal.current - f) * 130 - v * 21) * dt;
        f += v * dt;
      }
      // Climbing lifts the nose, sinking drops it.
      const want = Math.max(-15, Math.min(15, -v * 11));
      lean += (want - lean) * 0.14;
      const busy =
        Math.abs(goal.current - f) > 0.0002 || Math.abs(v) > 0.001 || Math.abs(lean) > 0.05;
      if (!busy) {
        f = goal.current;
        v = lean = 0;
      }
      show();
      frame = busy ? requestAnimationFrame(tick) : 0;
    };
    wake.current = () => {
      if (calm.matches) {
        f = goal.current;
        v = lean = 0;
        show();
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const io = new IntersectionObserver(([e]) =>
      el.toggleAttribute("data-away", !e.isIntersecting),
    );
    io.observe(el);
    return () => {
      wake.current = null;
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const fly = (to: number) => {
    setStep(to);
    goal.current = to / lastStep;
    wake.current?.();
  };

  return (
    <div className={s.stage} data-plan={plan} style={{ "--plan": plan } as CSSProperties}>
      <div ref={head} className={s.head} style={start}>
        <Sky />
        <div className={s.air}>
          <Craft plan={plan} tilt={tilt} />
        </div>
        {children}
        <p className={s.answer}>
          <strong>{number(calls)} calls</strong> a month cost <strong>{total}</strong>
          <br /> with {now.name}, your cheapest plan.
        </p>
      </div>

      <div className={s.card}>
        <div className={s.dial}>
          <label className={s.dialName} htmlFor="flight-calls">
            <strong>{number(calls)}</strong>
            <span>calls a month</span>
          </label>
          <div ref={track} className={s.track} style={start}>
            <input
              id="flight-calls"
              type="range"
              min={0}
              max={lastStep}
              step={1}
              value={step}
              aria-label="Calls a month"
              aria-valuetext={`${number(calls)} calls a month, ${total} with ${now.name}`}
              onChange={(e) => fly(Number(e.target.value))}
            />
            <span className={s.rail} aria-hidden="true" />
            <span className={s.thumb} aria-hidden="true">
              <i />
            </span>
          </div>
        </div>

        {/* On phones the table shows one plan, and these choose it. */}
        <div className={s.picker}>
          {plans.map((p, i) => (
            <button
              key={p.name}
              type="button"
              aria-pressed={plan === i}
              aria-label={p.name}
              onClick={() => fly(i * perPlan + perPlan / 2)}
            >
              <Still plan={i} />
            </button>
          ))}
        </div>

        <div className={s.sheet}>
          <div className={s.light} aria-hidden="true" />
          <table className={s.table}>
            <caption className={s.srOnly}>What each plan costs and includes</caption>
            <thead>
              <tr>
                <td className={s.corner} />
                {plans.map((p, i) => (
                  <th key={p.name} scope="col" data-on={plan === i || undefined}>
                    <Still plan={i} className={s.icon} />
                    <span className={s.name}>{p.name}</span>
                    <span className={s.price}>
                      {p.price ? (
                        <>
                          <b>${p.price}</b> a month
                        </>
                      ) : (
                        <>
                          <b>$0</b> for good
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      className={s.choose}
                      aria-label={
                        picked === i
                          ? `${p.name} chosen`
                          : `${p.cta}${p.price ? "" : ","} ${p.name}`
                      }
                      onClick={() => setPicked(picked === i ? null : i)}
                    >
                      {picked === i ? (
                        <>
                          <Check aria-hidden="true" /> Chosen
                        </>
                      ) : (
                        p.cta
                      )}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className={s.bill}>
                <th scope="row">
                  Your bill
                  <small>For {number(calls)} calls</small>
                </th>
                {plans.map((p, i) => {
                  const b = bill(p, calls);
                  return (
                    <td key={p.name} data-on={plan === i || undefined}>
                      <strong>{b ? money(b.total) : "Not enough"}</strong>
                      <small>
                        {!b
                          ? `Stops at ${number(p.included)}`
                          : b.over
                            ? `$${p.price} + ${number(b.over)} × ${money(p.extra ?? 0)}`
                            : p.price
                              ? `$${p.price}, all included`
                              : "All included"}
                      </small>
                    </td>
                  );
                })}
              </tr>
            </tbody>
            <Rows plan={plan} />
          </table>
        </div>
        <p className={s.note} role="status">
          {picked === null
            ? "Extra calls are counted in thousands. Prices are in US dollars, before tax."
            : `${plans[picked].name} it is. You can change plans on any day of the month.`}
        </p>
      </div>
    </div>
  );
}
