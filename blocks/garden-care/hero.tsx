"use client";

import { Minus, Phone, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { hours, isNesting, MONTHS, PARTS, PHONE, PHONE_LINK, sentence } from "./garden";
import s from "./garden-care.module.css";
import { Plan } from "./plan";
import { useGarden } from "./store";

export function Header() {
  const { cost } = useGarden();
  return (
    <header className={s.header}>
      <a href="#top" className={s.brand}>
        Tuesday, hedge
      </a>
      <nav aria-label="Page">
        <a href="#once">One-off jobs</a>
        <a href="#share">You and us</a>
        <a href="#planting">Autumn planting</a>
        <a href="#team">Team</a>
      </nav>
      <a href={PHONE_LINK} className={s.call} aria-label={`Call ${PHONE}`}>
        <Phone size={18} aria-hidden="true" />
        <span>{PHONE}</span>
      </a>
      <a href="#visit" className={s.headPrice}>
        <b>£{cost.monthly}</b> Book
      </a>
    </header>
  );
}

function Steppers() {
  const { garden, change } = useGarden();
  return (
    <div className={s.steppers}>
      {PARTS.map((p) => {
        const value = garden[p.id];
        return (
          <fieldset key={p.id} className={s.stepper}>
            <legend className={s.hidden}>{p.name}</legend>
            <p>
              <span>{p.name}</span>
              <output>
                {value}
                {p.unit && ` ${p.unit}`}
              </output>
            </p>
            <div>
              <button
                type="button"
                aria-label={`Less: ${p.name}`}
                disabled={value === 0}
                onClick={() => change(p.id, -1)}
              >
                <Minus size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`More: ${p.name}`}
                disabled={value === p.max}
                onClick={() => change(p.id, 1)}
              >
                <Plus size={18} aria-hidden="true" />
              </button>
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

function Year() {
  const { year, month, pick, garden } = useGarden();
  const now = year[month];
  if (!now) return null;
  return (
    <section className={s.year} aria-labelledby="year-title">
      <div className={s.yearNow} aria-live="polite">
        <h2 id="year-title">{MONTHS[month]}</h2>
        <p>{sentence(now)}</p>
        <b>{hours(now.minutes)}</b>
      </div>
      <div className={s.grid}>
        {PARTS.map((p, row) => (
          <span
            key={p.id}
            className={s.rowName}
            style={{ "--row": row + 2 } as CSSProperties}
            aria-hidden="true"
          >
            {p.name}
          </span>
        ))}
        <span
          className={`${s.rowName} ${s.rowHours}`}
          style={{ "--row": 6 } as CSSProperties}
          aria-hidden="true"
        >
          Hours
        </span>
        {garden.hedge > 0 && (
          <span className={s.nesting} aria-hidden="true">
            Birds are nesting. The hedge waits.
          </span>
        )}
        {year.map((m, i) => {
          const name = MONTHS[i] ?? "";
          const at = { "--col": i + 2 } as CSSProperties;
          return (
            <div key={name} className={s.month} style={at} data-on={i === month || undefined}>
              <button
                type="button"
                aria-pressed={i === month}
                aria-label={`${name}, ${hours(m.minutes)}. ${sentence(m)}${isNesting(i) && garden.hedge ? " Birds are nesting, the hedge waits." : ""}`}
                onClick={() => pick(i)}
              >
                {name.slice(0, 3)}
              </button>
              {m.cells.map((c) => (
                <span
                  key={c.part}
                  aria-hidden="true"
                  className={s.cell}
                  data-part={c.part}
                  data-you={c.you || undefined}
                  style={{ "--row": PARTS.findIndex((p) => p.id === c.part) + 2 } as CSSProperties}
                >
                  {c.label}
                </span>
              ))}
              <span
                aria-hidden="true"
                className={s.cellHours}
                style={{ "--row": 6 } as CSSProperties}
              >
                {hours(m.minutes)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Hero() {
  const { cost } = useGarden();
  return (
    <>
      <section className={s.hero} aria-labelledby="hero-title">
        <div className={s.heroHead}>
          <h1 id="hero-title">A gardener who comes back every month</h1>
          <p>Set your garden below. The year of work and the price follow.</p>
        </div>
        <div className={s.stage}>
          <Plan />
        </div>
        <div className={s.panel}>
          <Steppers />
          <div className={s.price}>
            <p aria-live="polite">
              <strong>£{cost.monthly}</strong> a month
            </p>
            <p className={s.small}>{hours(cost.minutes)} a year, paid evenly</p>
          </div>
          <a href="#visit" className={s.cta}>
            Book a free visit
          </a>
        </div>
      </section>
      <Year />
    </>
  );
}
