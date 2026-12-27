"use client";

import { Check } from "lucide-react";
import { createContext, type ReactNode, useContext, useState } from "react";
import { diagnosis, estimate, type Job, jobs, type Kind, kinds, symptoms, weeksText } from "./jobs";
import { Lifted } from "./lifted";
import s from "./watch-repair.module.css";

type Bench = {
  kind: Kind;
  setKind: (kind: Kind) => void;
  picked: string[];
  setPicked: (ids: string[]) => void;
};
const BenchContext = createContext<Bench | null>(null);
export const useBench = () => {
  const bench = useContext(BenchContext);
  if (!bench) throw new Error("useBench needs a BenchProvider");
  return bench;
};

/** Holds the kind of watch and its symptoms for the price list, the estimate and the order form. */
export function BenchProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<Kind>("hand");
  const [picked, setPicked] = useState(["stopped"]);
  return (
    <BenchContext.Provider value={{ kind, setKind, picked, setPicked }}>
      {children}
    </BenchContext.Provider>
  );
}

function KindPicker({ name }: { name: string }) {
  const { kind, setKind } = useBench();
  return (
    <fieldset className={s.kinds}>
      <legend className={s.hidden}>Kind of watch</legend>
      {kinds.map((k) => (
        <label key={k.id}>
          <input type="radio" name={name} checked={kind === k.id} onChange={() => setKind(k.id)} />
          <span>{k.name}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Repairs() {
  const { kind } = useBench();
  return (
    <section className={s.repairs} id="repairs" aria-labelledby="repairs-title">
      <div className={s.repairsHead}>
        <h2 id="repairs-title">Repairs</h2>
        <KindPicker name="list-kind" />
      </div>
      <ul className={s.prices}>
        {(Object.keys(jobs) as Job[]).map((id) => {
          const { name, what, price, weeks } = jobs[id];
          const cost = price[kind];
          return (
            <li key={id} data-off={cost === null || undefined}>
              <h3>{name}</h3>
              <p>{what}</p>
              <span className={s.weeks}>{cost === null ? "" : weeksText(weeks)}</span>
              <span className={s.price}>
                {cost === null ? <small>Not for this kind</small> : `£${cost}`}
              </span>
            </li>
          );
        })}
      </ul>
      <p className={s.small}>
        A full service already includes a mainspring, regulating and refitted hands. Every
        mechanical repair is guaranteed for two years.
      </p>
    </section>
  );
}

export function Estimate() {
  const { kind, picked, setPicked } = useBench();
  const [last, setLast] = useState("stopped");
  const { lines, total, weeks } = estimate(picked, kind);
  const shown = picked.includes(last) ? last : picked[picked.length - 1];
  const found = shown ? diagnosis(shown, kind) : undefined;

  const toggle = (id: string) => {
    setLast(id);
    setPicked(picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id]);
  };

  return (
    <section className={s.estimate} id="estimate" aria-labelledby="estimate-title">
      <div className={s.ask}>
        <h2 id="estimate-title">What is it doing?</h2>
        <KindPicker name="estimate-kind" />
        <fieldset className={s.symptoms}>
          <legend>Choose everything that fits.</legend>
          {symptoms.map(({ id, name }) => (
            <label key={id}>
              <input type="checkbox" checked={picked.includes(id)} onChange={() => toggle(id)} />
              <Check aria-hidden="true" />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        {found && (
          <p className={s.soFar} aria-hidden="true">
            <strong>£{total}</strong>
            <span>{weeksText(weeks)}</span>
          </p>
        )}
      </div>
      <Lifted layer={found?.layer} />
      <div className={s.quote} aria-live="polite">
        {found ? (
          <>
            <p className={s.cause}>{found.cause}</p>
            <ul>
              {lines.map(({ job, price, included }) => (
                <li key={job}>
                  <span>{jobs[job].name}</span>
                  <span>{included ? "Included" : `£${price}`}</span>
                </li>
              ))}
            </ul>
            <p className={s.total}>
              <strong>£{total}</strong>
              <span>{weeksText(weeks)}</span>
            </p>
            <a className={s.button} href="#post">
              Send it in
            </a>
            <p className={s.small}>We open it first and call you if the price would change.</p>
          </>
        ) : (
          <p className={s.cause}>Nothing chosen yet. Then your watch is probably fine.</p>
        )}
      </div>
    </section>
  );
}
