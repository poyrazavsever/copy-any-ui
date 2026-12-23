"use client";

import { ArrowRight, Check, Plus } from "lucide-react";
import { Barbell } from "./barbell";
import { CLASS_PRICE, CLASSES } from "./data";
import s from "./gym.module.css";
import { usePlan } from "./plan";

export function Loader() {
  const { sessions, setSessions, classes, toggle, price, kilos } = usePlan();
  return (
    <>
      <div className={s.stage}>
        <Barbell sessions={sessions} classes={classes} />
      </div>
      <div className={s.loadGrid}>
        <div className={s.loadSide}>
          <fieldset className={s.often}>
            <legend>Sessions a week</legend>
            <div>
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n}>
                  <input
                    type="radio"
                    name="sessions"
                    value={n}
                    checked={sessions === n}
                    onChange={() => setSessions(n)}
                  />
                  <span>{n}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className={s.total} aria-live="polite">
            <strong>£{price}</strong>
            <span>a month, {kilos} kg on the bar</span>
          </p>
          <a className={s.btnDark} href="#first">
            Start with this
            <ArrowRight size={16} aria-hidden />
          </a>
        </div>
        <ul className={s.cards}>
          {CLASSES.map((c) => {
            const on = classes.includes(c.id);
            return (
              <li key={c.id}>
                <button type="button" aria-pressed={on} onClick={() => toggle(c.id)}>
                  <span className={s.cardIcon}>
                    {on ? <Check size={20} aria-hidden /> : <Plus size={20} aria-hidden />}
                  </span>
                  <span className={s.cardName}>{c.name}</span>
                  <span className={s.cardTime}>{c.time}</span>
                  <span className={s.cardPrice}>£{CLASS_PRICE} a month</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
