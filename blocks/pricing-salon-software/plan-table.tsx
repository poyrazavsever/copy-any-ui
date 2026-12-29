"use client";

import { Minus, Plus } from "lucide-react";
import { Count } from "./count";
import s from "./pricing-salon-software.module.css";
import { useSalon } from "./salon";
import { chairsText, extras, MOST, type PlanId, plans, pounds, reason } from "./sums";

export function Controls() {
  const { chairs, setChairs, yearly, setYearly } = useSalon();
  return (
    <div className={s.controls}>
      <div className={s.stepper}>
        <button
          type="button"
          aria-label="One chair less"
          disabled={chairs === 1}
          onClick={() => setChairs(chairs - 1)}
        >
          <Minus size={20} aria-hidden="true" />
        </button>
        <output aria-live="polite">{chairsText(chairs)}</output>
        <button
          type="button"
          aria-label="One chair more"
          disabled={chairs === MOST}
          onClick={() => setChairs(chairs + 1)}
        >
          <Plus size={20} aria-hidden="true" />
        </button>
      </div>
      <fieldset className={s.period}>
        <legend className={s.hidden}>How you pay</legend>
        <label>
          <input type="radio" name="period" checked={!yearly} onChange={() => setYearly(false)} />
          <span>Monthly</span>
        </label>
        <label>
          <input type="radio" name="period" checked={yearly} onChange={() => setYearly(true)} />
          <span>Yearly, two months free</span>
        </label>
      </fieldset>
    </div>
  );
}

export function PlanTable() {
  const { chairs, on, best, cost, times, period, pick, setChairs } = useSalon();

  const choose = (id: PlanId) => {
    pick(id);
    const start = document.getElementById("start");
    start?.focus({ preventScroll: true });
    start?.scrollIntoView();
  };

  return (
    <div className={s.plans}>
      {plans.map((plan) => {
        const wins = plan.id === best.id;
        const fits = chairs <= plan.upTo;
        const added = extras.filter((e) => on.includes(e.id) && !plan.has.includes(e.id));
        return (
          <article key={plan.id} className={s.plan} data-best={wins}>
            <h2>{plan.name}</h2>
            <p className={s.price}>
              {fits ? (
                <>
                  <b>
                    <Count value={cost(plan)} />
                  </b>
                  <span>a {period}</span>
                </>
              ) : (
                <span className={s.stop}>Up to {chairsText(plan.upTo)}</span>
              )}
            </p>
            <p className={s.maths}>
              {plan.base > 0 && `${pounds(plan.base * times)} + `}
              {chairs} × {pounds(plan.chair * times)}
              {added.length > 0 && ` + ${added.length} ${added.length === 1 ? "extra" : "extras"}`}
            </p>
            <p className={s.why}>
              {wins && <strong>Cheapest for {chairsText(chairs)}. </strong>}
              {reason(plan, chairs, on, times)}
            </p>
            {fits ? (
              <button type="button" className={s.choose} onClick={() => choose(plan.id)}>
                Try {plan.name}
              </button>
            ) : (
              <button type="button" className={s.choose} onClick={() => setChairs(plan.upTo)}>
                Show {chairsText(plan.upTo)}
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}

/** What the visitor would pay right now, always in reach at the top of the page. */
export function HeaderSum() {
  const { chairs, best, cost, period } = useSalon();
  return (
    <p className={s.headerSum}>
      <span>
        {chairsText(chairs)}, {best.name}
      </span>
      <b>
        <Count value={cost(best)} /> a {period}
      </b>
    </p>
  );
}
