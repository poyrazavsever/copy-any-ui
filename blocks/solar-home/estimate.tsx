"use client";

import { type CSSProperties, type KeyboardEvent, type PointerEvent, useState } from "react";
import { House } from "./house";
import {
  BATTERY,
  BUY,
  compass,
  direction,
  estimate,
  MAY,
  number,
  PANEL_KW,
  price,
  SELL,
  SUN_HOURS,
} from "./model";
import s from "./solar-home.module.css";
import { useRoof } from "./sun-day";

function Dial({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const turn = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const a = Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY);
    onChange((Math.round((a * 180) / Math.PI / 5) * 5 + 360) % 360);
  };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
    if (!step) return;
    e.preventDefault();
    onChange((value + step + 360) % 360);
  };
  return (
    <div
      className={s.dial}
      role="slider"
      tabIndex={0}
      aria-label="Direction the roof faces"
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={value}
      aria-valuetext={`${compass(value)}, ${value} degrees`}
      onKeyDown={keys}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        turn(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && turn(e)}
    >
      <span>N</span>
      <span>E</span>
      <span>S</span>
      <span>W</span>
      <i style={{ transform: `rotate(${value}deg)` }} />
    </div>
  );
}

function Slider(props: {
  label: string;
  show: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (n: number) => void;
}) {
  const { label, show, min, max, step, value, onChange } = props;
  return (
    <label className={s.slider}>
      <span>{label}</span>
      <b>{show}</b>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={show}
        style={{ "--at": (value - min) / (max - min) } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export function Estimate() {
  const { roof, change } = useRoof();
  const e = estimate(roof);
  return (
    <>
      <div className={s.set}>
        <div className={s.model}>
          <House roof={roof} hour={14.4} declination={MAY} />
        </div>
        <div className={s.controls}>
          <h2 id="roof-title">Now yours</h2>
          <Slider
            label="Roof side with sun"
            show={`${roof.area} m²`}
            min={20}
            max={50}
            step={1}
            value={roof.area}
            onChange={(area) => change({ area })}
          />
          <div className={s.facing}>
            <p>
              Faces <b>{compass(roof.facing)}</b>
              <span>Turn the needle to where the roof looks.</span>
            </p>
            <Dial value={roof.facing} onChange={(facing) => change({ facing })} />
          </div>
          <Slider
            label="Tilt"
            show={`${roof.tilt}°`}
            min={10}
            max={50}
            step={1}
            value={roof.tilt}
            onChange={(tilt) => change({ tilt })}
          />
          <Slider
            label="You use in a year"
            show={`${number(roof.use)} kWh`}
            min={1500}
            max={9000}
            step={100}
            value={roof.use}
            onChange={(use) => change({ use })}
          />
          <label className={s.switch}>
            <input
              type="checkbox"
              checked={roof.battery}
              onChange={(x) => change({ battery: x.target.checked })}
            />
            <i aria-hidden="true" />
            With a 5 kWh battery, £{number(BATTERY)}
          </label>
        </div>
      </div>
      <dl className={s.results} aria-live="polite">
        <div>
          <dt>
            {e.panels} panels, {e.kw.toFixed(1)} kW, make
          </dt>
          <dd>
            {number(e.make)} <small>kWh a year</small>
          </dd>
        </div>
        <div>
          <dt>Used at home</dt>
          <dd>
            {Math.round(e.share * 100)} <small>percent</small>
          </dd>
        </div>
        <div>
          <dt>Off your bill, about</dt>
          <dd>
            £{number(e.saving)} <small>a year</small>
          </dd>
        </div>
        <div>
          <dt>Pays back £{number(e.cost)} in</dt>
          <dd>
            {e.years > 40 ? "40+" : e.years.toFixed(1)} <small>years</small>
          </dd>
        </div>
      </dl>
      <div className={s.formula}>
        <h3>How we get there</h3>
        <p>
          {e.panels} panels × {PANEL_KW} kW × {SUN_HOURS} hours of full sun ×{" "}
          {direction(roof.facing, roof.tilt).toFixed(2)} for direction and tilt ={" "}
          <b>{number(e.make)} kWh</b>
        </p>
        <p>
          {number(e.home)} kWh used at home × £{BUY.toFixed(2)} + {number(e.make - e.home)} kWh sold
          × £{SELL.toFixed(2)} = <b>£{number(e.saving)}</b>
        </p>
        <p>
          This is an estimate, not an offer and not a promise. Shade, weather, your habits and the
          price of power change it. We measure before you decide anything.
        </p>
      </div>
    </>
  );
}

const SIZES = [
  { panels: 8, fits: "Terrace, two people" },
  { panels: 12, fits: "Semi, three or four people" },
  { panels: 16, fits: "Detached, or a car to charge" },
  { panels: 20, fits: "Big roof, heat pump" },
];

export function Prices() {
  const { roof } = useRoof();
  const { panels } = estimate(roof);
  const near = SIZES.reduce((a, b) =>
    Math.abs(b.panels - panels) < Math.abs(a.panels - panels) ? b : a,
  );
  return (
    <table className={s.prices}>
      <thead>
        <tr>
          <th scope="col">Panels</th>
          <th scope="col">Fits</th>
          <th scope="col">Power</th>
          <th scope="col">Fitted</th>
          <th scope="col">With battery</th>
        </tr>
      </thead>
      <tbody>
        {SIZES.map((x) => (
          <tr key={x.panels} data-on={x === near}>
            <th scope="row">{x.panels}</th>
            <td>
              {x.fits}
              {x === near && <small>Closest to the roof you set</small>}
            </td>
            <td>{(x.panels * PANEL_KW).toFixed(1)} kW</td>
            <td>£{number(price(x.panels))}</td>
            <td>£{number(price(x.panels) + BATTERY)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const DAYS = ["Tuesday", "Wednesday", "Thursday", "Saturday"];

export function Visit() {
  const { roof } = useRoof();
  const [day, setDay] = useState(DAYS[1]);
  const [sent, setSent] = useState("");
  if (sent)
    return (
      <p className={s.sent} role="status">
        Thank you, {sent}. We call tomorrow to agree a time on {day}. Bring a power bill to the
        table, we bring the ladder.
      </p>
    );
  return (
    <form
      className={s.form}
      onSubmit={(e) => {
        e.preventDefault();
        setSent(String(new FormData(e.currentTarget).get("name")).trim());
      }}
    >
      <fieldset>
        <legend>Which day is good?</legend>
        {DAYS.map((d) => (
          <label key={d}>
            <input type="radio" name="day" checked={d === day} onChange={() => setDay(d)} />
            <span>{d}</span>
          </label>
        ))}
      </fieldset>
      <label>
        Your name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Phone
        <input name="phone" type="tel" required autoComplete="tel" placeholder="01632 960000" />
      </label>
      <p>
        We bring along what you set above: {roof.area} m², facing {compass(roof.facing)},{" "}
        {roof.tilt}° steep.
      </p>
      <button type="submit" className={s.solid}>
        Ask for a visit
      </button>
    </form>
  );
}
