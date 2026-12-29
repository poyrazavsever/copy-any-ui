"use client";

import { Check, Phone, RotateCw } from "lucide-react";
import { useState } from "react";
import { bandAt, clock, faults, PHONE, PHONE_HREF, pounds } from "./data";
import s from "./plumber-tonight.module.css";
import { useTonight } from "./tonight";
import { Drip, Gauge, Valve } from "./valve";

export function Opening() {
  const { fault: id, pickFault, shut, turnValve, hour } = useTonight();
  const [ticks, setTicks] = useState<string[]>([]);
  const fault = faults.find((f) => f.id === id) ?? faults[0];

  return (
    <section className={s.opening} aria-labelledby="opening-title">
      <div className={s.ask}>
        <h1 id="opening-title">Water where it should not be?</h1>
        <div className={s.askRow}>
          <fieldset className={s.choices}>
            <legend className={s.hidden}>What is wrong?</legend>
            {faults.map((f) => (
              <label key={f.id}>
                <input
                  type="radio"
                  name="fault"
                  checked={f.id === id}
                  onChange={() => {
                    pickFault(f.id);
                    setTicks([]);
                  }}
                />
                <span>{f.name}</span>
              </label>
            ))}
          </fieldset>
          <p>
            Plumbers in Sedgeport, day and night. Pick your trouble and stop it first. The van comes
            after.
          </p>
        </div>
      </div>

      <div className={s.stage}>
        <span className={s.still} aria-hidden="true" />
        <div className={s.stageInner}>
          <Valve key={fault.valve} kind={fault.valve} name={fault.valveName} />
          <div className={s.where}>
            <h2>{fault.valveName}</h2>
            <p>{fault.where}</p>
          </div>
          <p className={s.hint} role="status">
            {shut ? (
              <Check size={22} strokeWidth={3} aria-hidden="true" />
            ) : (
              <RotateCw size={22} strokeWidth={2.5} aria-hidden="true" />
            )}
            {shut ? fault.done : fault.hint}
          </p>
          {fault.id === "cold" ? <Gauge filling={!shut} /> : <Drip on={!shut} className={s.leak} />}
        </div>
      </div>

      <div className={s.steps}>
        <ol>
          {fault.steps.map((step, i) => {
            const key = `${fault.id}${i}`;
            const done = i === 0 ? shut : ticks.includes(key);
            return (
              <li key={key}>
                <label>
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => {
                      if (i === 0) turnValve(!shut);
                      else setTicks(done ? ticks.filter((t) => t !== key) : [...ticks, key]);
                    }}
                  />
                  <span className={s.tick} aria-hidden="true">
                    <Check size={24} strokeWidth={3.5} />
                  </span>
                  <strong>{step.title}</strong>
                </label>
                <p>{step.text}</p>
              </li>
            );
          })}
        </ol>
        <p className={s.then}>
          <a className={s.call} href={PHONE_HREF}>
            <Phone size={20} aria-hidden="true" />
            {PHONE}
          </a>
          <span>
            Call-out at {clock(hour * 60)} is {pounds(bandAt(hour).callOut)}, first half hour
            included.
          </span>
        </p>
      </div>
      <i data-run className={s.runRight} aria-hidden="true" />
    </section>
  );
}
