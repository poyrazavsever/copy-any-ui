"use client";

import { X } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { CarView } from "./car";
import s from "./panel-beater.module.css";
import { DAMAGES, dayCount, estimate, jobOf, PANELS, pounds, range, verdict } from "./prices";
import { useShop } from "./shop-context";
import { VIEWS } from "./views";

/** In pounds: the slider and the bar above it share this scale. */
const MOST_EXCESS = 1000;

export function Drawing() {
  const { marks, repaired, setRepaired } = useShop();
  const [shown, setShown] = useState("left");

  return (
    <div className={s.drawing}>
      <div className={s.views}>
        {VIEWS.map((view) => (
          <CarView key={view.id} view={view} shown={view.id === shown} />
        ))}
      </div>
      <div className={s.viewTabs}>
        {VIEWS.map((view) => {
          const count = marks.filter((mark) =>
            view.regions.some((region) => region.id === mark.id && !region.echo),
          ).length;
          return (
            <button
              key={view.id}
              type="button"
              aria-pressed={view.id === shown}
              onClick={() => setShown(view.id)}
            >
              {view.name.replace(" side", "")}
              {count > 0 && (
                <b>
                  {count}
                  <span className={s.hidden}> marked</span>
                </b>
              )}
            </button>
          );
        })}
      </div>
      <div className={s.pull}>
        <button
          type="button"
          className={s.solid}
          disabled={!marks.length}
          onClick={() => setRepaired(!repaired)}
        >
          {repaired ? "Show the damage" : "Pull it smooth"}
        </button>
        <p>
          {repaired
            ? "The light runs straight again. That is what you collect."
            : "Left and right are as you sit in the car."}
        </p>
      </div>
    </div>
  );
}

export function Estimate() {
  const { marks, active, setDamage, remove, tap } = useShop();
  const [excess, setExcess] = useState(350);
  const { low, high, days } = estimate(marks);
  const current = marks.find((mark) => mark.id === active);
  const jobs = current && PANELS[current.id].jobs;
  const answer = verdict(low, high, excess);
  const share = (value: number) => Math.min(1, value / MOST_EXCESS);

  return (
    <section className={s.sheet} aria-labelledby="sheet-title">
      <div className={s.sheetMain}>
        <h2 id="sheet-title">{current ? PANELS[current.id].name : "Tap the panel that was hit"}</h2>
        <fieldset className={s.damage} disabled={!current}>
          <legend className={s.hidden}>Kind of damage</legend>
          {DAMAGES.map((item) => (
            <label key={item.id}>
              <input
                type="radio"
                name="damage"
                checked={current?.damage === item.id}
                disabled={Boolean(jobs && !jobs[item.id])}
                onChange={() => setDamage(item.id)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </fieldset>
        {jobs && !jobs.dent && (
          <p className={s.note}>Lamps do not dent. They scuff or they crack.</p>
        )}

        <ul className={s.lines}>
          {marks.map((mark) => {
            const [from, to, time] = jobOf(mark);
            const { name } = PANELS[mark.id];
            return (
              <li key={mark.id} data-active={mark.id === active || undefined}>
                <button type="button" className={s.lineName} onClick={() => tap(mark.id)}>
                  {name}
                  <small>
                    {DAMAGES.find((item) => item.id === mark.damage)?.label}, {dayCount(time)}
                  </small>
                </button>
                <span>{range(from, to)}</span>
                <button
                  type="button"
                  className={s.remove}
                  onClick={() => remove(mark.id)}
                  aria-label={`Remove ${name}`}
                >
                  <X size={18} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
        <div className={s.total} aria-live="polite">
          <p>
            <strong>{high ? range(low, high) : "£0"}</strong>
            {days > 0 && <span>{dayCount(days)} in the shop</span>}
          </p>
          <small>With paint, parts and VAT. Fixed in writing once we have seen the car.</small>
        </div>
      </div>

      <div className={s.insurer}>
        <label htmlFor="excess">
          Your insurance excess <output htmlFor="excess">{pounds(excess)}</output>
        </label>
        <div
          className={s.scale}
          aria-hidden="true"
          style={
            {
              "--from": share(low),
              "--to": share(high),
              "--excess": share(excess),
            } as CSSProperties
          }
        >
          <i />
          <b />
        </div>
        <input
          id="excess"
          type="range"
          min={0}
          max={MOST_EXCESS}
          step={50}
          value={excess}
          aria-valuetext={pounds(excess)}
          onChange={(event) => setExcess(Number(event.target.value))}
        />
        <p aria-live="polite">
          <strong>{answer.title}.</strong> {answer.text}
        </p>
      </div>
    </section>
  );
}
