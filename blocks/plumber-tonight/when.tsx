"use client";

import { Minus, Plus } from "lucide-react";
import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { bandAt, bands, clock, districts, pounds, visitPrice, windowFor } from "./data";
import s from "./plumber-tonight.module.css";
import { useTonight } from "./tonight";

export function Arrival() {
  const { hour, setHour, district, setDistrict } = useTonight();
  const [from, to] = windowFor(district, hour);

  return (
    <section className={s.arrival} id="arrival" aria-labelledby="arrival-title">
      <div className={s.wrap}>
        <div className={s.answer}>
          <h2 id="arrival-title">At your door between</h2>
          <p className={s.window} aria-live="polite">
            <span>{clock(hour * 60 + from)}</span> <small>and</small>{" "}
            <span>{clock(hour * 60 + to)}</span>
          </p>
          <div className={s.calling}>
            <button
              type="button"
              aria-label="An hour earlier"
              onClick={() => setHour((hour + 23) % 24)}
            >
              <Minus size={20} aria-hidden="true" />
            </button>
            <span>
              if you ring at <b>{clock(hour * 60)}</b>
            </span>
            <button
              type="button"
              aria-label="An hour later"
              onClick={() => setHour((hour + 1) % 24)}
            >
              <Plus size={20} aria-hidden="true" />
            </button>
          </div>
          <p className={s.quiet}>
            We ring when the van leaves. If a job before yours runs long, we tell you then, and you
            can cancel for nothing.
          </p>
        </div>
        <fieldset className={s.districts}>
          <legend>Where in Sedgeport?</legend>
          {districts.map((d, i) => {
            const [a, b] = windowFor(i, hour);
            return (
              <label key={d.name}>
                <input
                  type="radio"
                  name="district"
                  checked={i === district}
                  onChange={() => setDistrict(i)}
                />
                <span className={s.place}>{d.name}</span>
                <span className={s.minutes}>
                  {a} to {b} min
                </span>
              </label>
            );
          })}
        </fieldset>
      </div>
      <i data-run className={s.runRight} aria-hidden="true" />
    </section>
  );
}

const hours = Array.from({ length: 24 }, (_, h) => h);
const stays = [
  { minutes: 30, name: "Half an hour" },
  { minutes: 60, name: "An hour" },
  { minutes: 120, name: "Two hours" },
];

/** One hour of the ring, as long as its price. */
function wedge(hour: number) {
  const inner = 53;
  const outer = inner + (bandAt(hour).callOut / 140) * 33;
  const at = (deg: number, r: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  };
  const a = hour * 15 + 1;
  const b = hour * 15 + 14;
  return `M${at(a, inner)}L${at(a, outer)}A${outer} ${outer} 0 0 1 ${at(b, outer)}L${at(b, inner)}A${inner} ${inner} 0 0 0 ${at(a, inner)}z`;
}

export function PriceRing() {
  const { hour, setHour } = useTonight();
  const [stay, setStay] = useState(60);
  const ring = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const band = bandAt(hour);
  const extra = visitPrice(hour, stay) - band.callOut;

  const pick = (e: { clientX: number; clientY: number }) => {
    const box = ring.current?.getBoundingClientRect();
    if (!box) return;
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < box.width * 0.2) return;
    const deg = (Math.atan2(x, -y) * 180) / Math.PI + 360;
    setHour(Math.floor((deg % 360) / 15) % 24);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: 23, ArrowDown: 23, PageUp: 6, PageDown: 18 }[
      e.key
    ];
    if (by) setHour((hour + by) % 24);
    else if (e.key === "Home") setHour(0);
    else if (e.key === "End") setHour(23);
    else return;
    e.preventDefault();
  };

  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <div className={s.ringSide}>
        <div
          ref={ring}
          data-loop
          className={s.ring}
          role="slider"
          tabIndex={0}
          aria-label="Hour you ring us"
          aria-valuemin={0}
          aria-valuemax={23}
          aria-valuenow={hour}
          aria-valuetext={`${clock(hour * 60)}, call-out ${pounds(band.callOut)}`}
          onKeyDown={onKeyDown}
          onClick={pick}
          onPointerMove={(e) => held.current && pick(e)}
          onPointerUp={() => {
            held.current = false;
          }}
          onPointerCancel={() => {
            held.current = false;
          }}
        >
          <svg viewBox="-100 -100 200 200" aria-hidden="true">
            {hours.map((h) => (
              <path key={h} d={wedge(h)} className={h === hour ? s.hourOn : s.hour} />
            ))}
          </svg>
          {[0, 6, 12, 18].map((h) => (
            <span key={h} className={s.hourName} data-at={h} aria-hidden="true">
              {h}
            </span>
          ))}
          <div className={s.ringText} aria-hidden="true">
            <b>{pounds(band.callOut)}</b>
            <span>at {clock(hour * 60)}</span>
          </div>
          <span
            className={s.knobArm}
            style={{ transform: `rotate(${hour * 15 + 7.5}deg)` }}
            aria-hidden="true"
          >
            <i
              className={s.knob}
              onPointerDown={(e: PointerEvent) => {
                held.current = true;
                ring.current?.setPointerCapture(e.pointerId);
              }}
            />
          </span>
        </div>
      </div>
      <div className={s.priceText}>
        <h2 id="prices-title">The price goes round with the clock</h2>
        <p>
          The call-out covers the drive and the first half hour. After that you pay for each quarter
          hour we start. VAT is in every figure.
        </p>
        <table>
          <thead>
            <tr>
              <th scope="col">When you ring</th>
              <th scope="col">Call-out</th>
              <th scope="col">Quarter hour</th>
            </tr>
          </thead>
          <tbody>
            {bands.map((b) => (
              <tr key={b.id} data-on={b.id === band.id}>
                <th scope="row">
                  {b.name}{" "}
                  <span>
                    {b.from} to {b.to}
                  </span>
                </th>
                <td>{pounds(b.callOut)}</td>
                <td>{pounds(b.quarter)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <fieldset className={s.stays}>
          <legend>If we stay</legend>
          {stays.map((x) => (
            <label key={x.minutes}>
              <input
                type="radio"
                name="stay"
                checked={x.minutes === stay}
                onChange={() => setStay(x.minutes)}
              />
              <span>{x.name}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.sum} aria-live="polite">
          <b>{pounds(visitPrice(hour, stay))}</b>
          <span>
            {pounds(band.callOut)} call-out
            {extra ? ` and ${extra / band.quarter} × ${pounds(band.quarter)}` : ", nothing on top"}.
            Parts are extra, shown to you first.
          </span>
        </p>
      </div>
      <i data-run className={s.runLeft} aria-hidden="true" />
    </section>
  );
}
