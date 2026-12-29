"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  AGES,
  BANDS,
  type Band,
  LOOK_FEE,
  MACHINES,
  MAX_AGE,
  type Machine,
  pounds,
  type Symptom,
  weigh,
} from "./data";
import { Front, Inside } from "./drawings";
import s from "./repair-appliance.module.css";

type Fault = {
  machine: Machine;
  symptom: Symptom;
  pick: (machine: number, symptom: number) => void;
  at: [number, number];
  /** True after the first choice, so the page opens on a still picture. */
  touched: boolean;
};

const FaultContext = createContext<Fault | null>(null);

export function useFault() {
  const fault = useContext(FaultContext);
  if (!fault) throw new Error("useFault needs a FaultProvider");
  return fault;
}

export function FaultProvider({ children }: { children: ReactNode }) {
  const [at, setAt] = useState<[number, number]>([0, 0]);
  const [touched, setTouched] = useState(false);
  const value = useMemo(
    () => ({
      at,
      touched,
      machine: MACHINES[at[0]],
      symptom: MACHINES[at[0]].symptoms[at[1]],
      pick: (machine: number, symptom: number) => {
        setTouched(true);
        setAt([machine, symptom]);
      },
    }),
    [at, touched],
  );
  return <FaultContext.Provider value={value}>{children}</FaultContext.Provider>;
}

function Callout({ symptom }: { symptom: Symptom }) {
  const [x, y] = symptom.at;
  return (
    <span
      key={symptom.says}
      className={s.callout}
      style={{ "--x": `${(x / 240) * 100}%`, "--y": `${(y / 340) * 100}%` } as CSSProperties}
    >
      <b>{symptom.partName}</b>
    </span>
  );
}

const VERDICTS = {
  repair: "Repair it",
  close: "Close call",
  replace: "Replace it",
};

function Meter({ machine, band }: { machine: Machine; band: Band }) {
  const [age, setAge] = useState(6);
  const { verdict, repairYear, newYear, left } = weigh(machine, band, age);
  const years = age === 0 ? "under a year" : age === 1 ? "1 year" : `${age} years`;

  return (
    <div className={s.meter}>
      <p className={s.meterTop}>
        <label htmlFor="ra-age">
          Age: <b>{years}</b>
        </label>
        <output htmlFor="ra-age" data-verdict={verdict}>
          {VERDICTS[verdict]}
        </output>
      </p>
      <div className={s.scale}>
        <input
          id="ra-age"
          type="range"
          min={0}
          max={MAX_AGE}
          value={age}
          aria-valuetext={`${years}. ${VERDICTS[verdict]}`}
          onChange={(e) => setAge(Number(e.target.value))}
        />
        <span className={s.cells} aria-hidden="true">
          {AGES.map((year) => (
            <i
              key={year}
              data-verdict={weigh(machine, band, year).verdict}
              data-now={year === age || undefined}
            />
          ))}
        </span>
        <span className={s.scaleEnds} aria-hidden="true">
          <span>New</span>
          <span>{MAX_AGE} years</span>
        </span>
      </div>
      <p className={s.meterWhy}>
        {age < 2
          ? "Find the receipt first. It may still be under guarantee, and then it costs you nothing."
          : `Repaired, about ${pounds(repairYear)} for each of the ${left === 1 ? "one year" : `${left} years`} we expect. A new one, ${pounds(newYear)} a year.`}
      </p>
    </div>
  );
}

export function Diagnose() {
  const { machine, symptom, at, pick, touched } = useFault();
  const fee = BANDS[symptom.band];

  return (
    <div className={s.diagnose} data-touched={touched || undefined}>
      <fieldset className={s.row}>
        <legend className={s.srOnly}>Which machine is it?</legend>
        <div className={s.units}>
          {MACHINES.map((m, i) => {
            const on = i === at[0];
            const shown = on ? symptom : m.symptoms[0];
            return (
              <label
                key={m.id}
                className={s.unit}
                data-on={on || undefined}
                style={
                  { "--i": i, "--open": on ? 1 : 0, "--past": i > at[0] ? 1 : 0 } as CSSProperties
                }
              >
                <input
                  className={s.srOnly}
                  type="radio"
                  name="ra-machine"
                  checked={on}
                  onChange={() => pick(i, 0)}
                />
                <span className={s.cabinet}>
                  <span className={s.innards}>
                    <Inside id={m.id} suspect={on ? shown.part : ""} noise={shown.noise} />
                  </span>
                  <span className={s.panel}>
                    <Front id={m.id} />
                  </span>
                  {on && <Callout symptom={symptom} />}
                </span>
                <span className={s.unitName}>{m.tab}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className={s.bench}>
        <div className={s.stage} aria-hidden="true">
          <div className={s.cabinet} key={machine.id}>
            <span className={s.innards}>
              <Inside id={machine.id} suspect={symptom.part} noise={symptom.noise} />
            </span>
            <span className={s.panel}>
              <Front id={machine.id} />
            </span>
            <Callout symptom={symptom} />
          </div>
        </div>

        <fieldset className={s.symptoms}>
          <legend>What does it do?</legend>
          {machine.symptoms.map((x, i) => (
            <label key={x.says}>
              <input
                type="radio"
                name="ra-symptom"
                checked={x === symptom}
                onChange={() => pick(at[0], i)}
              />
              <span>{x.says}</span>
            </label>
          ))}
        </fieldset>

        <div className={s.causes} aria-live="polite">
          <h2>Most likely, in this order</h2>
          <ol>
            {symptom.causes.map((cause) => (
              <li key={cause}>{cause}</li>
            ))}
          </ol>
          <p>
            <b>Safe to try now.</b> {symptom.attempt}
          </p>
        </div>

        <div className={s.fee}>
          <div className={s.feeTop}>
            <p className={s.price}>
              <span className={s.srOnly}>Fixed fee </span>
              {pounds(fee.price)}
            </p>
            <p>
              <b>Fixed fee, band {symptom.band}</b>
              <br />
              {fee.covers}
            </p>
          </div>
          <Meter machine={machine} band={symptom.band} />
          <a className={s.button} href="#visit">
            Book a visit
          </a>
        </div>
      </div>
      <p className={s.small}>
        The fee includes the visit, the work, the part and VAT. If we find something else, you hear
        the new band before we start. Say no and you pay {pounds(LOOK_FEE)} for the visit.
      </p>
    </div>
  );
}
