"use client";

import { Check, Plus } from "lucide-react";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { BASE, coneOf, cones, cost, extra, extras, monthly, sentence } from "./menu";
import s from "./pricing-scoops.module.css";
import { type Load, makeTower, SLICES, still, type Tower } from "./tower";

const opening = cones[2].picks;
const loads = (picks: string[]): Load[] => [
  { id: BASE.id, pull: 0 },
  ...picks.map((id) => ({ id, pull: extra(id).pull })),
];
const all = [BASE, ...extras];
const slices = Array.from({ length: SLICES }, (_, i) => ({ id: `slice-${i}`, i }));

export function Builder() {
  const [picks, setPicks] = useState(opening);
  const [yearly, setYearly] = useState(false);
  const [taken, setTaken] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const tower = useRef<Tower | null>(null);
  const first = useMemo(() => still(loads(opening)), []);

  const now = useRef(picks);
  const pick = (next: string[]) => {
    now.current = next;
    setPicks(next);
    setTaken(false);
    tower.current?.stack(loads(next));
  };
  const flip = (id: string) =>
    pick(now.current.includes(id) ? now.current.filter((p) => p !== id) : [...now.current, id]);

  const off = useRef(flip);
  off.current = flip;
  useEffect(() => {
    if (!box.current) return;
    const el = box.current;
    const made = makeTower(el, loads(now.current));
    tower.current = made;
    /* Tapping a scoop takes it off. The list does the same for keyboards and screen readers. */
    const tap = (e: MouseEvent) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>("[data-scoop]")?.dataset.scoop;
      if (id && id !== BASE.id) off.current(id);
      else if (id) made.nudge(0.6);
    };
    el.addEventListener("click", tap);
    const hello = setTimeout(() => made.nudge(0.42), 500);
    return () => {
      clearTimeout(hello);
      el.removeEventListener("click", tap);
      made.end();
    };
  }, []);

  const month = monthly(picks);
  const price = (v: number) => `£${cost(v, yearly)}`;
  const chosen = coneOf(picks);
  const words = sentence(picks);

  return (
    <div className={s.layout}>
      <header className={s.intro}>
        <h1>Pricing by the scoop</h1>
        <p>
          Pallina is a website builder. Everybody starts with the same first scoop. What goes on top
          is up to you.
        </p>
      </header>

      <div
        className={s.stage}
        style={{ "--count": picks.length + 1 } as CSSProperties}
        aria-hidden="true"
      >
        <div className={s.tower} ref={box}>
          {slices.map(({ id, i }) => (
            <i
              key={id}
              data-slice={i}
              className={s.slice}
              style={{ "--i": i, transform: first.slices[i] } as CSSProperties}
            />
          ))}
          {/* biome-ignore lint/performance/noImgElement: a plain image, copied without config */}
          <img className={s.stand} src="/blocks/pricing-scoops/stand.webp" alt="" />
          {all.map((e) => {
            const at = first.scoops.get(e.id);
            return (
              <div
                key={e.id}
                data-scoop={e.id}
                className={s.scoop}
                style={
                  at
                    ? { transform: at.transform, zIndex: at.z + 1 }
                    : { visibility: "hidden" as const }
                }
              >
                {/* biome-ignore lint/performance/noImgElement: a plain image, copied without config */}
                <img src={e.picture} alt="" draggable={false} />
                {/* biome-ignore lint/performance/noImgElement: a plain image, copied without config */}
                <img
                  data-shade=""
                  src="/blocks/pricing-scoops/shade.webp"
                  alt=""
                  draggable={false}
                  style={{ opacity: at?.shade ?? 0 }}
                />
                <i className={s.hit} />
              </div>
            );
          })}
        </div>
      </div>

      <fieldset className={s.cones}>
        <legend>Rather not choose?</legend>
        {cones.map((c) => (
          <label key={c.id}>
            <input
              type="radio"
              name="scoops-cone"
              checked={chosen === c.id}
              onChange={() => pick(c.picks)}
            />
            <span className={s.name}>{c.name}</span>
            <span className={s.price}>{price(monthly(c.picks))}</span>
            <span className={s.about}>{c.about}</span>
          </label>
        ))}
      </fieldset>

      <div className={s.menu}>
        <fieldset className={s.pace}>
          <legend className={s.hidden}>Pay by the</legend>
          {[false, true].map((y) => (
            <label key={String(y)}>
              <input
                type="radio"
                name="scoops-pace"
                checked={yearly === y}
                onChange={() => {
                  setYearly(y);
                  setTaken(false);
                }}
              />
              <span>{y ? "Yearly, two months free" : "Monthly"}</span>
            </label>
          ))}
        </fieldset>

        <ul className={s.list}>
          <li className={s.row} data-on="">
            {/* biome-ignore lint/performance/noImgElement: a plain image, copied without config */}
            <img src={BASE.picture} alt="" />
            <span className={s.name}>{BASE.name}</span>
            <span className={s.price}>{price(BASE.price)}</span>
            <span className={s.about}>{BASE.about}</span>
          </li>
          {extras.map((e) => {
            const on = picks.includes(e.id);
            return (
              <li key={e.id}>
                <button
                  type="button"
                  className={s.row}
                  data-on={on ? "" : undefined}
                  aria-pressed={on}
                  onClick={() => flip(e.id)}
                >
                  {/* biome-ignore lint/performance/noImgElement: a plain image, copied without config */}
                  <img src={e.picture} alt="" />
                  <span className={s.name}>{e.name}</span>
                  <span className={s.price}>{price(e.price)}</span>
                  <span className={s.about}>{e.about}</span>
                  <span className={s.mark}>
                    {on ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className={s.order}>
          <p className={s.sum}>
            <strong>{price(month)}</strong> {yearly ? "a year" : "a month"}
          </p>
          <p className={s.words} aria-live="polite">
            {taken ? "Your cone is on hold for a day. Nothing to pay yet." : words}
            <span className={s.hidden}>
              {" "}
              {price(month)} {yearly ? "a year" : "a month"}.
            </span>
          </p>
          <button
            type="button"
            className={s.take}
            data-done={taken || undefined}
            onClick={() => {
              setTaken(true);
              tower.current?.nudge(-0.7);
            }}
          >
            {taken ? (
              <>
                <Check aria-hidden="true" /> Held for you
              </>
            ) : (
              "Take this cone"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
