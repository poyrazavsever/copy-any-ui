"use client";

import { useRef, useState } from "react";
import { CabinSheet } from "./cabin-sheet";
import { CABINS, type CabinId, type Filter, matches, nightsOf, pounds, START } from "./data";
import { Filters } from "./filters";
import { LakeMap } from "./lake-map";
import s from "./stay-search.module.css";
import { useView } from "./use-view";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Finder() {
  const box = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const flight = useRef<Animation | null>(null);
  const view = useView(box);
  const [filter, setFilter] = useState<Filter>(START);
  const [lit, setLit] = useState<CabinId | null>("boathouse");
  const [chosen, setChosen] = useState<CabinId | null>(null);

  const cabins = CABINS.map((cabin) => ({
    cabin,
    fits: matches(cabin, filter),
  }));
  const fitting = cabins.filter((c) => c.fits).map((c) => c.cabin);
  const list = fitting.filter((c) => view.sees(c.x, c.y));
  const nights = nightsOf(filter.from, filter.to);
  const open = CABINS.find((c) => c.id === chosen);

  const pinOf = (id: CabinId) => box.current?.querySelector<HTMLElement>(`[data-pin="${id}"]`);

  /** The photo leaves from the pin, or goes back into it. */
  const fly = (id: CabinId, back: boolean) => {
    const to = photo.current;
    const pin = pinOf(id)?.getBoundingClientRect();
    if (!to || !pin || still()) return null;
    const end = to.getBoundingClientRect();
    const paper = to.cloneNode() as HTMLImageElement;
    paper.className = s.flying;
    paper.alt = "";
    box.current?.closest(`.${s.app}`)?.append(paper);
    const at = (r: DOMRect) => ({
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
    });
    const middle = new DOMRect(pin.left - 60, pin.top - 70, pin.width + 120, pin.height + 90);
    const frames = [
      { ...at(pin), borderRadius: "4px", easing: "cubic-bezier(.3,0,.3,1)" },
      { ...at(middle), offset: 0.3, easing: "cubic-bezier(.6,0,.1,1)" },
      { ...at(end), borderRadius: "0px" },
    ];
    to.style.visibility = "hidden";
    flight.current?.finish();
    const run = paper.animate(frames, {
      duration: back ? 420 : 720,
      direction: back ? "reverse" : "normal",
      fill: "both",
    });
    run.onfinish = () => {
      paper.remove();
      to.style.visibility = "";
    };
    flight.current = run;
    return run;
  };
  const choose = (id: CabinId) => {
    setChosen(id);
    requestAnimationFrame(() => requestAnimationFrame(() => fly(id, false)));
  };
  const close = () => {
    if (!chosen) return;
    fly(chosen, true);
    setChosen(null);
    const id = chosen;
    requestAnimationFrame(() => pinOf(id)?.focus({ preventScroll: true }));
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape closes the open cabin
    <div className={s.app} onKeyDown={(e) => e.key === "Escape" && close()}>
      <header className={s.bar}>
        <p className={s.brand}>Tarnholt Cabins</p>
        <Filters filter={filter} onChange={(f) => setFilter({ ...filter, ...f })} />
      </header>
      <div className={s.side}>
        <div className={s.list} inert={!!open}>
          <h1 aria-live="polite">
            {list.length === 1 ? "1 cabin" : `${list.length} cabins`} in view
          </h1>
          {fitting.length > list.length && (
            <button className={s.more} onClick={view.showAll} type="button">
              {fitting.length - list.length} more round the lake
            </button>
          )}
          {!fitting.length && (
            <>
              <p className={s.none}>
                Nothing free with all of that. Try other days or fewer wishes.
              </p>
              <button
                className={s.more}
                onClick={() => setFilter({ ...START, from: filter.from, to: filter.to })}
                type="button"
              >
                Keep the days, drop the rest
              </button>
            </>
          )}
          <ul>
            {list.map((c) => (
              <li key={c.id}>
                <button
                  className={s.entry}
                  data-lit={lit === c.id || undefined}
                  onBlur={() => setLit(null)}
                  onClick={() => choose(c.id)}
                  onFocus={() => setLit(c.id)}
                  onPointerEnter={() => setLit(c.id)}
                  onPointerLeave={() => setLit(null)}
                  type="button"
                >
                  <img alt={c.alt} data-cabin={c.id} src={c.picture} />
                  <strong>{c.name}</strong>
                  <strong className={s.sum}>{pounds(c.price)}</strong>
                  <span>
                    {c.place}, {c.water} m to the water
                  </span>
                  <span className={s.sum}>{pounds(c.price * nights)} in all</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {open && (
          <CabinSheet
            cabin={open}
            filter={filter}
            fits={matches(open, filter)}
            key={open.id}
            onClose={close}
            photo={photo}
          />
        )}
      </div>
      <LakeMap
        box={box}
        cabins={cabins}
        chosen={chosen}
        lit={lit}
        onChoose={choose}
        onLight={setLit}
        view={view}
      />
    </div>
  );
}
