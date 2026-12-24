"use client";

import { ArrowRight, Check } from "lucide-react";
import { type FormEvent, Fragment, useCallback, useEffect, useRef, useState } from "react";
import { paintings } from "./paintings";
import s from "./pricing-painted.module.css";
import { getWatercolour, type Pigments, readPigments } from "./watercolour";

export interface Plan {
  name: string;
  monthly: number;
  /** Per month when a year is paid at once. */
  yearly: number;
  pitch: string;
  cta: string;
  features: string[];
}

export interface Row {
  label: string;
  /** One answer per plan. true is a dab of green, false is "No". */
  values: (string | boolean)[];
}

export interface Group {
  name: string;
  rows: Row[];
}

const FINISHED = 5;
const LIFT_SECONDS = 1.5;

/** Keeps one painting alive: it grows on the active card and is washed out of the others. */
function usePaint(active: number, total: number) {
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const wake = useRef<() => void>(() => {});
  const current = useRef(active);

  useEffect(() => {
    const studio = getWatercolour();
    const first = canvases.current[0];
    if (!studio || !first) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const inks: Pigments = readPigments(first);
    const sheets = Array.from({ length: total }, () => ({ time: 0, lift: 1, stale: true }));
    let frame = 0;
    let before = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, before ? (now - before) / 1000 : 0.016);
      before = now;
      let busy = false;
      sheets.forEach((sheet, i) => {
        const canvas = canvases.current[i];
        if (!canvas) return;
        const on = i === current.current;
        const { time, lift } = sheet;
        if (still.matches) {
          sheet.time = on ? FINISHED : 0;
          sheet.lift = on ? 0 : 1;
        } else if (on) {
          if (sheet.lift >= 1) sheet.time = 0;
          sheet.lift = sheet.time === 0 ? 0 : Math.max(0, sheet.lift - dt * 2.4);
          sheet.time = Math.min(FINISHED, sheet.time + dt);
        } else {
          sheet.lift = Math.min(1, sheet.lift + dt / LIFT_SECONDS);
        }
        const moved = time !== sheet.time || lift !== sheet.lift;
        if (moved || sheet.stale) {
          const ratio = canvas.height / Math.max(1, canvas.clientHeight);
          const unit = (Math.max(canvas.clientHeight, 370) / 500) * ratio;
          const aside = Math.min(64, Math.max(0, 420 - canvas.clientWidth));
          studio.paint(canvas, paintings[i], inks, unit, sheet.time, sheet.lift, aside);
          sheet.stale = false;
        }
        if (moved && !still.matches) busy = true;
      });
      frame = busy ? requestAnimationFrame(tick) : 0;
      if (!busy) before = 0;
    };
    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(() => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvases.current.forEach((canvas, i) => {
        if (!canvas) return;
        const w = Math.round(canvas.clientWidth * ratio);
        const h = Math.round(canvas.clientHeight * ratio);
        if (canvas.width === w && canvas.height === h) return;
        canvas.width = w;
        canvas.height = h;
        sheets[i].stale = true;
      });
      wake.current();
    });
    for (const canvas of canvases.current) if (canvas) observer.observe(canvas);
    const motion = () => wake.current();
    still.addEventListener("change", motion);
    return () => {
      observer.disconnect();
      still.removeEventListener("change", motion);
      cancelAnimationFrame(frame);
      wake.current = () => {};
    };
  }, [total]);

  useEffect(() => {
    current.current = active;
    wake.current();
  }, [active]);

  return canvases;
}

function Price({ plan, yearly, moved }: { plan: Plan; yearly: boolean; moved: boolean }) {
  const value = yearly ? plan.yearly : plan.monthly;
  return (
    <p className={s.price}>
      <span className={s.amount}>
        £
        <span key={value} className={s.digits} data-moved={moved || undefined}>
          {value}
        </span>
      </span>
      <span className={s.per}>
        {yearly
          ? `a month, £${(plan.yearly * 12).toLocaleString("en-GB")} a year`
          : "a month, plus VAT"}
      </span>
    </p>
  );
}

/** The button turns into a phone field, and the shop gets rung back. */
function Start({ plan }: { plan: Plan }) {
  const [step, setStep] = useState<"button" | "form" | "done">("button");
  const [number, setNumber] = useState("");
  const [wrong, setWrong] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLParagraphElement>(null);
  const id = `phone-${plan.name.toLowerCase().replaceAll(" ", "-")}`;

  useEffect(() => {
    if (step === "form") field.current?.focus({ preventScroll: true });
    if (step === "done") done.current?.focus({ preventScroll: true });
  }, [step]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (number.replace(/\D/g, "").length < 9) {
      setWrong(true);
      field.current?.focus();
      return;
    }
    setStep("done");
  };

  if (step === "done") {
    return (
      <p className={s.done} ref={done} tabIndex={-1}>
        <Check size={18} strokeWidth={1.8} aria-hidden="true" />
        We will ring you within the hour.
      </p>
    );
  }
  if (step === "form") {
    return (
      <form className={s.form} onSubmit={send} noValidate>
        <label className={s.hidden} htmlFor={id}>
          Your shop’s phone number, to start with {plan.name}
        </label>
        <input
          id={id}
          ref={field}
          type="tel"
          autoComplete="tel"
          placeholder="Your shop’s number"
          value={number}
          aria-invalid={wrong}
          aria-describedby={wrong ? `${id}-wrong` : undefined}
          onChange={(e) => {
            setNumber(e.target.value);
            setWrong(false);
          }}
          onKeyDown={(e) => e.key === "Escape" && setStep("button")}
        />
        <button type="submit" aria-label="Ring me back">
          <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
        </button>
        {wrong && (
          <span id={`${id}-wrong`} className={s.wrong} role="alert">
            That number looks too short.
          </span>
        )}
      </form>
    );
  }
  return (
    <button type="button" className={s.cta} onClick={() => setStep("form")}>
      {plan.cta}
    </button>
  );
}

function Dab({ turn }: { turn: number }) {
  return (
    <svg
      viewBox="0 0 24 20"
      width="24"
      height="20"
      className={s.dab}
      style={{ transform: `rotate(${turn}deg)` }}
      aria-hidden="true"
    >
      <path d="M1.8 10.6c.7-1.3 2.3-1.7 3.3-.6 1.4 1.5 2.5 3 3.5 4.6C11.9 9.2 16 5 21.3 1.7c.9-.5 1.7.3 1.1 1.1C17.6 7.9 14 13 11.2 18c-.9 1.6-3 1.7-4 .2-1.5-2.3-3.2-4.2-5-6-.5-.5-.6-1.1-.4-1.6Z" />
    </svg>
  );
}

export function Plans({ plans, groups }: { plans: Plan[]; groups: Group[] }) {
  const [yearly, setYearly] = useState(false);
  const [moved, setMoved] = useState(false);
  const [active, setActive] = useState(1);
  const [compared, setCompared] = useState(1);
  const canvases = usePaint(active, plans.length);
  const cards = useRef<(HTMLLIElement | null)[]>([]);

  // Stacked cards have no pointer to follow: the one in the middle of the screen gets the paint.
  const follow = useCallback(() => {
    if (!matchMedia("(max-width: 1000px)").matches) return;
    const middle = innerHeight * 0.5;
    let best = -1;
    let near = innerHeight * 0.5;
    cards.current.forEach((card, i) => {
      if (!card) return;
      const r = card.getBoundingClientRect();
      const away = Math.max(r.top - middle, middle - r.bottom, 0);
      if (away < near) {
        near = away;
        best = i;
      }
    });
    if (best >= 0) setActive(best);
  }, []);

  useEffect(() => {
    // The pointer may already rest on a card when the page wakes up.
    const under = cards.current.findIndex((card) => card?.matches(":hover"));
    if (under >= 0) setActive(under);
    follow();
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow);
    return () => {
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
    };
  }, [follow]);

  return (
    <>
      <div className={s.billing}>
        <span aria-hidden="true" data-on={!yearly || undefined}>
          Monthly
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={yearly}
          aria-label="Pay yearly, two months free"
          className={s.switch}
          onClick={() => {
            setMoved(true);
            setYearly(!yearly);
          }}
        >
          <span />
        </button>
        <span aria-hidden="true" data-on={yearly || undefined}>
          Yearly, two months free
        </span>
      </div>

      <ul className={s.cards}>
        {plans.map((plan, i) => (
          <li
            key={plan.name}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className={s.card}
            data-active={active === i || undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            onPointerDown={() => setActive(i)}
            onFocus={() => setActive(i)}
          >
            <div className={s.sheet} aria-hidden="true">
              <canvas
                ref={(el) => {
                  canvases.current[i] = el;
                }}
              />
            </div>
            <div className={s.lead}>
              <h2 className={s.name}>{plan.name}</h2>
              <Price plan={plan} yearly={yearly} moved={moved} />
              <p className={s.pitch}>{plan.pitch}</p>
            </div>
            <ul className={s.features}>
              {plan.features.map((f) => (
                <li key={f}>
                  <Check size={17} strokeWidth={1.6} aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
            <Start plan={plan} />
          </li>
        ))}
      </ul>

      <section className={s.compare} aria-labelledby="compare-title">
        <h2 id="compare-title" className={s.heading}>
          Side by side
        </h2>
        <fieldset className={s.pick}>
          <legend className={s.hidden}>Plan to look at</legend>
          {plans.map((plan, i) => (
            <label key={plan.name}>
              <input
                type="radio"
                name="compared"
                checked={compared === i}
                onChange={() => setCompared(i)}
              />
              <span>{plan.name}</span>
            </label>
          ))}
        </fieldset>
        <table className={s.table} data-compared={compared}>
          <caption className={s.hidden}>What each plan includes</caption>
          <thead>
            <tr>
              <td />
              {plans.map((plan) => (
                <th key={plan.name} scope="col">
                  {plan.name}
                  <span>£{yearly ? plan.yearly : plan.monthly} a month</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <Fragment key={group.name}>
                <tr className={s.group}>
                  <th scope="colgroup" colSpan={4}>
                    {group.name}
                  </th>
                </tr>
                {group.rows.map((row, r) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {row.values.map((value, i) => (
                      <td key={plans[i].name}>
                        {value === true ? (
                          <>
                            <Dab turn={((r * 47 + i * 83) % 14) - 7} />
                            <span className={s.hidden}>Yes</span>
                          </>
                        ) : value === false ? (
                          <span className={s.no}>No</span>
                        ) : (
                          value
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
