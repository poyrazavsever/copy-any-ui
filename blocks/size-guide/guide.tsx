"use client";

import { Check, Minus, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { HowTo } from "./how-to";
import { Sheet } from "./sheet";
import s from "./size-guide.module.css";
import {
  type Answer,
  answer,
  type Garment,
  garments,
  inUnit,
  type Kind,
  say,
  type Unit,
} from "./sizes";
import { Table } from "./table";

const tastes = ["very close", "close", "as it is cut", "loose", "very loose"];

function advice(g: Garment, body: number, taste: number, a: Answer, unit: Unit) {
  const room = (i: number) => say(Math.max(0, g.made[i] - body), unit);
  if (a.other !== null) {
    const [small, big] = [Math.min(a.size, a.other), Math.max(a.size, a.other)];
    const why =
      taste < 0
        ? "You like it close, so start with"
        : taste > 0
          ? "You like it loose, so start with"
          : "Try both if you can. If not, take";
    return `You are between ${g.sizes[small]} and ${g.sizes[big]}. ${g.sizes[small]} leaves ${room(small)} of room at the ${g.round}, ${g.sizes[big]} leaves ${room(big)}. ${why} ${g.sizes[a.size]}.`;
  }
  const feel =
    taste < 0
      ? "It will sit close and still let you move."
      : taste > 0
        ? "It will hang easily, with air under it."
        : "That is how we drew it.";
  return `${room(a.size)} of room at the ${g.round}. ${feel}`;
}

export function Guide() {
  const [kind, setKind] = useState<Kind>("shirt");
  const [bodies, setBodies] = useState(
    () => Object.fromEntries(garments.map((g) => [g.kind, g.first])) as Record<Kind, number>,
  );
  const [fit, setFit] = useState(2);
  const [unit, setUnit] = useState<Unit>("cm");
  const [taken, setTaken] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);

  const garment = garments.find((g) => g.kind === kind) ?? garments[0];
  const body = bodies[kind];
  const taste = (fit - 2) / 2;
  const found = answer(garment, body, taste);
  const size = garment.sizes[found.size];
  const mine = `${kind} ${size}`;

  const measure = useCallback(
    (v: number) => {
      const clean = Math.max(garment.low, Math.min(garment.high, v));
      setBodies((b) => (b[garment.kind] === clean ? b : { ...b, [garment.kind]: clean }));
    },
    [garment],
  );

  useEffect(() => {
    if (!taken) return;
    const t = setTimeout(() => setTaken(null), 4000);
    return () => clearTimeout(t);
  }, [taken]);

  const step = unit === "cm" ? 1 : 1.27;
  const commit = () => {
    if (draft === null) return;
    const v = Number.parseFloat(draft.replace(",", "."));
    if (Number.isFinite(v)) measure(unit === "cm" ? v : v * 2.54);
    setDraft(null);
  };

  return (
    <>
      <div className={s.top}>
        <div className={s.talk}>
          <h2 id="size-guide-title" className={s.title}>
            Pull the tape, get your size
          </h2>

          <fieldset className={s.kinds}>
            <legend className={s.hidden}>What are you buying?</legend>
            {garments.map((g) => (
              <label key={g.kind}>
                <input
                  type="radio"
                  name="size-guide-kind"
                  checked={kind === g.kind}
                  onChange={() => {
                    setKind(g.kind);
                    setDraft(null);
                  }}
                />
                <span>{g.name}</span>
              </label>
            ))}
          </fieldset>

          <div className={s.result}>
            <p className={s.big}>
              <span className={s.hidden}>Your size: </span>
              <span key={mine}>{size}</span>
            </p>
            <p className={s.why} aria-live="polite">
              {advice(garment, body, taste, found, unit)}
            </p>
          </div>

          <div className={s.knobs}>
            <div className={s.row}>
              <label htmlFor="size-guide-body">Your {garment.round}</label>
              <div className={s.stepper}>
                <button type="button" aria-label="Smaller" onClick={() => measure(body - step)}>
                  <Minus aria-hidden="true" />
                </button>
                <span className={s.number}>
                  <input
                    id="size-guide-body"
                    inputMode="decimal"
                    autoComplete="off"
                    value={draft ?? String(inUnit(body, unit))}
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={commit}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commit();
                      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                        e.preventDefault();
                        setDraft(null);
                        measure(body + (e.key === "ArrowUp" ? step : -step));
                      }
                    }}
                  />
                  <span>{unit}</span>
                </span>
                <button type="button" aria-label="Bigger" onClick={() => measure(body + step)}>
                  <Plus aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className={s.row}>
              <label htmlFor="size-guide-fit">You like it</label>
              <div className={s.fit}>
                <input
                  id="size-guide-fit"
                  type="range"
                  min={0}
                  max={4}
                  value={fit}
                  aria-valuetext={tastes[fit]}
                  onChange={(e) => setFit(+e.target.value)}
                />
                <span aria-hidden="true">
                  <span>close</span>
                  <span>loose</span>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className={s.take}
            data-done={taken === mine}
            onClick={() => setTaken(mine)}
          >
            {taken === mine ? (
              <>
                <Check aria-hidden="true" /> {garment.name} set to {size}
              </>
            ) : (
              `Take ${size}`
            )}
          </button>
        </div>

        <Sheet
          garment={garment}
          body={body}
          size={found.size}
          place={found.place}
          unit={unit}
          pull={measure}
        />
      </div>

      <Table
        garment={garment}
        size={found.size}
        unit={unit}
        setUnit={(u) => {
          setDraft(null);
          setUnit(u);
        }}
        pick={(i) => {
          /* The body this size was drawn for. */
          setDraft(null);
          setFit(2);
          measure(garment.made[i] - garment.room);
        }}
      />
      <HowTo />
    </>
  );
}
