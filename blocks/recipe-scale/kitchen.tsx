"use client";

import { ArrowLeft, ArrowRight, Check, Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./art";
import { amount, type Key, keys, MOST, names, steps, type Units } from "./recipe";
import s from "./recipe-scale.module.css";
import { Scale } from "./scale";
import { Timer, useClocks } from "./timer";

const FIRST: Key[] = ["tomatoes", "bread", "garlic", "basil"];

export function Kitchen() {
  const [guests, setGuests] = useState(4);
  const [units, setUnits] = useState<Units>("metric");
  const [list, setList] = useState<ReadonlySet<Key>>(() => new Set(FIRST));
  const [step, setStep] = useState(0);
  const [cooking, setCooking] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const { clocks, press } = useClocks();
  const method = steps(guests, units);
  const all = list.size === keys.length;
  const now = method[step];
  const last = method.length - 1;

  const toggle = (k: Key) => {
    const next = new Set(list);
    if (!next.delete(k)) next.add(k);
    setList(next);
  };

  // While cooking the screen stays awake, where the browser can do that.
  useEffect(() => {
    if (!cooking) return;
    let lock: { release: () => Promise<void> } | undefined;
    let over = false;
    navigator.wakeLock
      ?.request("screen")
      .then((l) => {
        if (over) l.release();
        else lock = l;
      })
      .catch(() => {});
    return () => {
      over = true;
      lock?.release().catch(() => {});
    };
  }, [cooking]);

  useEffect(() => {
    if (!cooking) return;
    const turn = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setStep((n) => Math.min(last, n + 1));
      if (e.key === "ArrowLeft") setStep((n) => Math.max(0, n - 1));
    };
    addEventListener("keydown", turn);
    return () => removeEventListener("keydown", turn);
  }, [cooking, last]);

  const cook = (at: number) => {
    setStep(at);
    setCooking(true);
    dialog.current?.showModal();
  };

  return (
    <>
      <div className={s.top}>
        <h2 className={s.title}>Tomato and bread soup</h2>
        <Scale list={list} guests={guests} />

        <div className={s.side}>
          <p className={s.intro}>
            Yesterday’s loaf, good tinned tomatoes and forty-five minutes. Tap a thing and it goes
            on the scale.
          </p>
          <div className={s.tools}>
            <fieldset className={s.guests}>
              <legend className={s.hidden}>Guests</legend>
              <button
                type="button"
                aria-label="One guest fewer"
                disabled={guests === 1}
                onClick={() => setGuests(guests - 1)}
              >
                <Minus aria-hidden="true" />
              </button>
              <output aria-live="polite">
                <b>{guests}</b> {guests === 1 ? "guest" : "guests"}
              </output>
              <button
                type="button"
                aria-label="One guest more"
                disabled={guests === MOST}
                onClick={() => setGuests(guests + 1)}
              >
                <Plus aria-hidden="true" />
              </button>
            </fieldset>
            <fieldset className={s.units}>
              <legend className={s.hidden}>Units</legend>
              {(["metric", "cups"] as const).map((u) => (
                <label key={u}>
                  <input
                    type="radio"
                    name="rs-units"
                    checked={units === u}
                    onChange={() => setUnits(u)}
                  />
                  <span>{u === "metric" ? "Grams" : "Cups"}</span>
                </label>
              ))}
            </fieldset>
          </div>

          <ul className={s.list}>
            {keys.map((k) => {
              const a = amount(k, guests, units);
              return (
                <li key={k}>
                  <button type="button" aria-pressed={list.has(k)} onClick={() => toggle(k)}>
                    <Icon name={k} className={s.icon} />
                    <span className={s.name}>{names[k]}</span>
                    <span className={s.amount}>
                      {a.small && <small>{a.small}</small>}
                      <b>{a.big}</b>
                    </span>
                    <span className={s.tick} aria-hidden="true">
                      {list.has(k) ? <Check /> : <Plus />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className={s.actions}>
            <button type="button" className={s.main} onClick={() => cook(0)}>
              Start cooking
            </button>
            <button
              type="button"
              className={s.quiet}
              onClick={() => setList(new Set(all ? [] : keys))}
            >
              {all ? "Clear the pan" : "Weigh it all"}
            </button>
          </div>
        </div>
      </div>

      <ol className={s.method} aria-label="Method">
        {method.map((m, i) => (
          <li key={m.title}>
            <h3>{m.title}</h3>
            <p>{m.text}</p>
            {m.timer && (
              <Timer
                {...m.timer}
                clock={clocks[i]}
                onPress={() => press(i, m.timer?.minutes ?? 0)}
              />
            )}
          </li>
        ))}
      </ol>
      <p className={s.hidden} role="status">
        {method
          .filter((m, i) => m.timer && clocks[i]?.left === 0)
          .map((m) => `${m.timer?.label} ready.`)
          .join(" ")}
      </p>

      <dialog
        ref={dialog}
        className={s.cook}
        aria-label="Cook along"
        onClose={() => setCooking(false)}
      >
        <div className={s.page}>
          <header>
            <p>
              Step {step + 1} of {method.length}
            </p>
            <div className={s.others}>
              {method.map((m, i) =>
                m.timer && i !== step && clocks[i] ? (
                  <Timer
                    key={m.title}
                    {...m.timer}
                    clock={clocks[i]}
                    onPress={() => press(i, m.timer?.minutes ?? 0)}
                  />
                ) : null,
              )}
            </div>
            <button type="button" aria-label="Stop cooking" onClick={() => dialog.current?.close()}>
              <X aria-hidden="true" />
            </button>
          </header>
          <div className={s.now} key={step} aria-live="polite">
            <h3>{now.title}</h3>
            <p>{now.text}</p>
            {now.timer && (
              <Timer
                {...now.timer}
                clock={clocks[step]}
                onPress={() => press(step, now.timer?.minutes ?? 0)}
              />
            )}
          </div>
          <footer>
            <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>
              <ArrowLeft aria-hidden="true" /> Back
            </button>
            {step < last ? (
              <button type="button" className={s.next} onClick={() => setStep(step + 1)}>
                {method[step + 1].title} <ArrowRight aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className={s.next} onClick={() => dialog.current?.close()}>
                Eat while it is hot
              </button>
            )}
          </footer>
        </div>
      </dialog>
    </>
  );
}
