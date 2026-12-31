"use client";

import { Plus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import s from "./meal-box.module.css";
import { bill, DELIVERY, type Dish, dishes, evenings, pounds, rates, weekdays } from "./menu";

const find = (id: string) => dishes.find((d) => d.id === id) ?? null;
const empty = (): (Dish | null)[] => [find("salmon"), find("caesar"), null, null, null];

export function Filler() {
  const [people, setPeople] = useState(2);
  const [nights, setNights] = useState(3);
  const [places, setPlaces] = useState<(Dish | null)[]>(empty);
  const [swap, setSwap] = useState<number | null>(null);
  const [air, setAir] = useState<number[]>([]);
  const [full, setFull] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const flights = useRef(new Set<{ run: Animation; plate: HTMLElement }>());

  useEffect(() => {
    const all = flights.current;
    return () => {
      for (const f of all) {
        f.run.cancel();
        f.plate.remove();
      }
    };
  }, []);

  /** The plate itself leaves the menu and lands on its place, along one arc. */
  const fly = useCallback((from: Element, to: number) => {
    const target = box.current?.querySelector(`[data-place="${to}"]`);
    if (!target || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = from.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const plate = from.cloneNode() as HTMLElement;
    plate.removeAttribute("class");
    plate.setAttribute("alt", "");
    plate.setAttribute("aria-hidden", "true");
    Object.assign(plate.style, {
      position: "fixed",
      zIndex: "20",
      left: `${a.left}px`,
      top: `${a.top}px`,
      width: `${a.width}px`,
      height: `${a.height}px`,
      borderRadius: "50%",
      pointerEvents: "none",
      willChange: "transform",
    });
    box.current?.closest(`.${s.root}`)?.append(plate);
    const dx = b.left + b.width / 2 - a.left - a.width / 2;
    const dy = b.top + b.height / 2 - a.top - a.height / 2;
    const lift = Math.min(260, 90 + Math.hypot(dx, dy) * 0.22);
    const size = b.width / a.width;
    const frames = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      const y = dy * t - lift * 4 * t * (1 - t);
      const scale = 1 + (size - 1) * t ** 1.6 + 0.12 * Math.sin(Math.PI * t);
      return {
        transform: `translate(${dx * t}px, ${y}px) rotate(${t * 200}deg) scale(${scale})`,
      };
    });
    const run = plate.animate(frames, {
      duration: 640 + Math.min(260, Math.hypot(dx, dy) * 0.25),
      easing: "cubic-bezier(0.4, 0.1, 0.4, 1)",
      fill: "forwards",
    });
    const flight = { run, plate };
    flights.current.add(flight);
    setAir((n) => [...n, to]);
    run.finished
      .catch(() => undefined)
      .then(() => {
        flights.current.delete(flight);
        plate.remove();
        setAir((n) => {
          const i = n.indexOf(to);
          return i < 0 ? n : n.filter((_, k) => k !== i);
        });
        target.animate(
          [{ transform: "scale(1.09)" }, { transform: "scale(0.98)" }, { transform: "none" }],
          { duration: 260, easing: "ease-out" },
        );
      });
  }, []);

  const inBox = places.slice(0, nights);
  const picked = inBox.filter((d): d is Dish => !!d);
  const sum = bill(people, nights, picked);
  const left = nights - picked.length;

  const add = (dish: Dish, plate: Element | null) => {
    const to = swap ?? inBox.findIndex((d) => !d);
    if (to < 0) {
      setFull(true);
      return;
    }
    if (plate) fly(plate, to);
    setPlaces(places.map((d, i) => (i === to ? dish : d)));
    setSwap(null);
    setFull(false);
    setOrdered(false);
  };

  const takeOut = () => {
    setPlaces(places.map((d, i) => (i === swap ? null : d)));
    setSwap(null);
    setFull(false);
    setOrdered(false);
  };

  const message = ordered
    ? "Done. It arrives on Sunday, before two."
    : swap !== null
      ? `Pick another dish for ${weekdays[swap]}.`
      : full
        ? "The box is full. Tap a plate in it to swap."
        : left
          ? `${left} ${left === 1 ? "evening" : "evenings"} still open.`
          : "Full. Tap a plate to swap it.";

  return (
    <section className={s.filler} id="box" aria-labelledby="filler-title">
      <div className={s.fillerHead}>
        <h2 id="filler-title">This week, six dishes</h2>
        <div className={s.choices}>
          <fieldset>
            <legend>People</legend>
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={n === people}
                onClick={() => {
                  setPeople(n);
                  setOrdered(false);
                }}
              >
                {n}
              </button>
            ))}
          </fieldset>
          <fieldset>
            <legend>Evenings</legend>
            {evenings.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={n === nights}
                onClick={() => {
                  setNights(n);
                  setSwap(null);
                  setFull(false);
                  setOrdered(false);
                }}
              >
                {n}
              </button>
            ))}
          </fieldset>
        </div>
      </div>

      <div className={s.fillerBody}>
        <ul className={s.dishes}>
          {dishes.map((d) => (
            <li key={d.id}>
              <button type="button" onClick={(e) => add(d, e.currentTarget.querySelector("img"))}>
                <span className={s.plate}>
                  {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                  <img src={d.src} alt={d.alt} width={1000} height={1000} />
                  <i>
                    <Plus size={22} aria-hidden="true" />
                  </i>
                </span>
                <b>{d.name}</b>
                <span>
                  {d.minutes} minutes{d.extra ? `, ${pounds(d.extra)} extra a portion` : ""}
                </span>
                <span>Contains: {d.contains.toLowerCase()}</span>
              </button>
            </li>
          ))}
        </ul>

        <aside className={s.boxSide} aria-label="Your box">
          <div className={s.box} ref={box}>
            <div className={s.places} data-count={nights}>
              {inBox.map((dish, i) => (
                <button
                  key={weekdays[i]}
                  type="button"
                  className={s.place}
                  disabled={!dish}
                  aria-pressed={swap === i}
                  aria-label={
                    dish ? `${weekdays[i]}: ${dish.name}. Swap it` : `${weekdays[i]}: nothing yet`
                  }
                  onClick={() => {
                    setSwap(swap === i ? null : i);
                    setFull(false);
                  }}
                >
                  <span data-place={i} data-air={air.includes(i) || undefined}>
                    {dish ? (
                      // biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand
                      <img src={dish.src} alt="" width={1000} height={1000} />
                    ) : null}
                  </span>
                  {weekdays[i]}
                </button>
              ))}
            </div>
            <p className={s.message} aria-live="polite">
              {message}
              {swap !== null ? (
                <button type="button" onClick={takeOut}>
                  <X size={16} aria-hidden="true" /> Take it out
                </button>
              ) : null}
            </p>
            <dl className={s.bill}>
              <div>
                <dt>
                  {sum.portions} portions at {pounds(sum.rate)}
                </dt>
                <dd>{pounds(sum.food)}</dd>
              </div>
              <div>
                <dt>Salmon and clam extra</dt>
                <dd>{pounds(sum.extra)}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>{pounds(picked.length ? DELIVERY : 0)}</dd>
              </div>
            </dl>
            <div className={s.pay}>
              <p>
                <b>{pounds(sum.total)}</b> <span>this week</span>
              </p>
              <button type="button" disabled={left > 0 || ordered} onClick={() => setOrdered(true)}>
                {ordered ? "Ordered" : left ? `${left} to go` : "Order the box"}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

export function PriceTable() {
  return (
    <table>
      <thead>
        <tr>
          <td />
          {evenings.map((n) => (
            <th key={n} scope="col">
              {n} evenings
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Object.entries(rates).map(([n, row]) => (
          <tr key={n}>
            <th scope="row">
              {n} {n === "1" ? "person" : "people"}
            </th>
            {evenings.map((e) => (
              <td key={e}>{pounds(row[e] ?? 0)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
