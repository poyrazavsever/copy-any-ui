"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, type ReactNode, useState } from "react";
import s from "./aircon-install.module.css";
import { House } from "./house";
import { useRoom } from "./room-context";
import { AREA, PEOPLE, pounds, ROOF_SHARE, SIDES, WATTS_PER_M2, whole } from "./sum";

export function Header() {
  const { result } = useRoom();
  return (
    <header className={s.header}>
      <a className={s.brand} href="#top">
        Tessaly Air
      </a>
      <nav className={s.nav} aria-label="Page">
        <a href="#day">Fitting day</a>
        <a href="#noise">Noise</a>
        <a href="#service">Service</a>
        <a href="#renting">Renting</a>
      </nav>
      <p className={s.running}>
        {result.kw.toFixed(1)} kW <span>{pounds(result.unit.price)}</span>
      </p>
      <a className={s.button} href="#quote">
        Get a quote
      </a>
    </header>
  );
}

export function Stepper({
  value,
  min,
  max,
  onChange,
  less,
  more,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  less: string;
  more: string;
}) {
  return (
    <div className={s.stepper}>
      <button
        type="button"
        aria-label={less}
        aria-disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus aria-hidden="true" size={18} />
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label={more}
        aria-disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus aria-hidden="true" size={18} />
      </button>
    </div>
  );
}

function Term({ watts, how, children }: { watts: number; how: string; children: ReactNode }) {
  return (
    <div className={s.term}>
      {children}
      <p className={s.watts} data-none={watts === 0}>
        {whole(watts)} W
      </p>
      <p className={s.how}>{how}</p>
    </div>
  );
}

export function Hero() {
  const { room, change, result } = useRoom();
  const [on, setOn] = useState(true);
  const extra = Math.max(0, room.people - PEOPLE.included);
  const side = SIDES.find((one) => one.id === room.side);

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.opening}>
        <h1 id="hero-title">Which room is too hot?</h1>
        <p>
          We fit and service air conditioning in Orrinford. Set your room below and see the size,
          the sum and the price.
        </p>
      </div>

      <div className={s.stage}>
        <House state={{ ...room, on }} />
        <div className={s.answer}>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            className={s.power}
            onClick={() => setOn((old) => !old)}
          >
            <span aria-hidden="true" />
            Cooling {on ? "on" : "off"}
          </button>
          <p className={s.kw} aria-live="polite">
            {result.kw.toFixed(1)}
            <span> kW</span>
          </p>
        </div>
      </div>

      <div className={s.sum}>
        <Term watts={result.base} how={`${room.area} m² × ${WATTS_PER_M2} W`}>
          <label htmlFor="area" className={s.termName}>
            Floor area
          </label>
          <div className={s.slider}>
            <input
              id="area"
              type="range"
              min={AREA.min}
              max={AREA.max}
              value={room.area}
              aria-valuetext={`${room.area} square metres`}
              style={
                {
                  "--filled": `${((room.area - AREA.min) / (AREA.max - AREA.min)) * 100}%`,
                } as CSSProperties
              }
              onChange={(event) => change({ area: Number(event.target.value) })}
            />
          </div>
        </Term>

        <Term
          watts={result.sun}
          how={side?.share ? `${side.name}: ${side.share}% more` : "North: no direct sun"}
        >
          <span id="side-name" className={s.termName}>
            Window faces
          </span>
          <div className={s.choices} role="radiogroup" aria-labelledby="side-name">
            {SIDES.map((one) => (
              <label key={one.id}>
                <input
                  type="radio"
                  name="side"
                  aria-label={one.name}
                  checked={room.side === one.id}
                  onChange={() => change({ side: one.id })}
                />
                <span>{one.letter}</span>
              </label>
            ))}
          </div>
        </Term>

        <Term watts={result.roof} how={room.roof ? `${ROOF_SHARE}% more` : "Shaded from above"}>
          <span id="above-name" className={s.termName}>
            Straight above
          </span>
          <div className={s.choices} role="radiogroup" aria-labelledby="above-name">
            {[true, false].map((roof) => (
              <label key={String(roof)}>
                <input
                  type="radio"
                  name="above"
                  checked={room.roof === roof}
                  onChange={() => change({ roof })}
                />
                <span>{roof ? "Roof" : "Rooms"}</span>
              </label>
            ))}
          </div>
        </Term>

        <Term
          watts={result.people}
          how={extra ? `${extra} more than two × 120 W` : "Two are included"}
        >
          <span className={s.termName}>People, most evenings</span>
          <Stepper
            value={room.people}
            min={PEOPLE.min}
            max={PEOPLE.max}
            onChange={(people) => change({ people })}
            less="One person fewer"
            more="One person more"
          />
        </Term>

        <div className={s.total}>
          <p className={s.totalWatts}>{whole(result.total)} W</p>
          <p className={s.suggest}>
            <strong>{result.unit.kw.toFixed(1)} kW wall unit</strong>
            <strong>{pounds(result.unit.price)}</strong>
          </p>
          <p className={s.how}>Fitted, VAT included. The next size up from your sum.</p>
        </div>
      </div>
      <p className={s.rule}>
        A rule of thumb for a 2.4 m ceiling and ordinary insulation. Big glass, thin walls or a
        kitchen changes it, so we measure at your home before you order anything.
      </p>
    </section>
  );
}
