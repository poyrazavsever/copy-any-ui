"use client";

import { CloudRain, Pause } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { accessOf, PLACES, type PlaceId, placeOf, pounds, WHENS } from "./data";
import { face, line, project, VIEW } from "./geometry";
import { HouseView } from "./house-view";
import { useRoof } from "./roof-context";
import s from "./roofer.module.css";
import { useRain } from "./use-rain";

const spot = (id: PlaceId) => project(...placeOf(id).at);

/** A close look at one place, cut out of the same house. */
function Close({ id, done }: { id: PlaceId; done: boolean }) {
  const [x, y] = spot(id);
  return (
    <svg
      className={s.close}
      viewBox={`${x - 150} ${y - 92} 300 170`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`${placeOf(id).name}, ${done ? "repaired" : "damaged"}`}
    >
      <HouseView mended={(p) => p !== id || done} />
    </svg>
  );
}

export function Hero() {
  const { chosen, choose, mended, toggle, setAbout } = useRoof();
  const [raining, setRaining] = useState(true);
  const [asked, setAsked] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const place = placeOf(chosen);
  const done = mended.includes(chosen);
  const [x, y] = spot(chosen);
  const [px, py] = place.at;
  const [, floor] = project(px, py, place.floor);
  const access = place.access && accessOf(place.access);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRaining(false);
      setAsked(true);
    }
  }, []);
  useRain(canvas, drawing, place, !done, raining, () => setRaining(false));

  // The rain that tired by itself comes back; the one the visitor stopped does not.
  const wake = () => {
    if (!asked) setRaining(true);
  };
  const pick = (id: PlaceId) => {
    choose(id);
    wake();
  };

  return (
    <section className={s.hero} aria-labelledby="roofer-title">
      <h1 id="roofer-title">After the storm, point at the roof</h1>

      <div className={s.stage}>
        <div className={s.house}>
          <svg
            ref={drawing}
            viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
            role="img"
            aria-label="A white house with a slate roof, a wing, a chimney and a flat extension, in the rain"
          >
            <path
              d={line([14.4, 6.2, 0], [15.9, 5.4, 0], [15.9, 0.4, 0], [14.4, 1.2, 0])}
              className={s.shadow}
            />
            <HouseView mended={(id) => mended.includes(id)} />
            <g key={chosen} className={s.leak} data-on={!done}>
              {place.id !== "gutter" && (
                <path
                  className={s.floor}
                  d={face(
                    [px - 0.9, py - 0.9, place.floor],
                    [px + 0.9, py - 0.9, place.floor],
                    [px + 0.9, py + 0.9, place.floor],
                    [px - 0.9, py + 0.9, place.floor],
                  )}
                />
              )}
              <ellipse cx={x} cy={floor} rx="54" ry="31" />
              <path d={`M${x} ${y}V${floor}`} />
            </g>
          </svg>
          {PLACES.map((p) => {
            const [a, b] = spot(p.id);
            return (
              <button
                key={p.id}
                type="button"
                className={s.mark}
                aria-label={p.name}
                aria-pressed={p.id === chosen}
                data-done={mended.includes(p.id)}
                style={
                  {
                    left: `${((a - VIEW.x) / VIEW.w) * 100}%`,
                    top: `${((b - VIEW.y) / VIEW.h) * 100}%`,
                  } as CSSProperties
                }
                onClick={() => pick(p.id)}
              >
                <span />
              </button>
            );
          })}
        </div>
        <div className={s.rain} aria-hidden="true">
          <canvas ref={canvas} />
        </div>
        <button
          type="button"
          className={s.weather}
          onClick={() => {
            setAsked(raining);
            setRaining(!raining);
          }}
        >
          {raining ? <Pause aria-hidden /> : <CloudRain aria-hidden />}
          {raining ? "Pause the rain" : "Let it rain"}
        </button>
      </div>

      <fieldset className={s.names} aria-label="Places on the roof">
        {PLACES.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === chosen}
            onClick={() => pick(p.id)}
          >
            {p.name}
          </button>
        ))}
      </fieldset>

      <div className={s.sheet} aria-live="polite">
        <h2>{place.name}</h2>
        <p className={s.sign}>{place.sign}</p>
        <ol className={s.when} aria-label="How soon">
          {WHENS.map((w) => (
            <li
              key={w.id}
              data-on={w.id === place.when}
              aria-current={w.id === place.when ? "true" : undefined}
            >
              {w.name}
            </li>
          ))}
        </ol>
        <p className={s.why}>{place.why}</p>
        <p className={s.price}>
          <b>
            {pounds(place.price[0])} to {pounds(place.price[1])}
          </b>
          <span>
            {access
              ? `plus scaffolding (${access.name.toLowerCase()}), ${pounds(access.price)}`
              : "no scaffolding needed"}
          </span>
        </p>
        <div className={s.actions}>
          <button
            type="button"
            className={s.primary}
            onClick={() => {
              toggle(chosen);
              wake();
            }}
          >
            {done ? "Undo the repair" : "Show the repair"}
          </button>
          {/* biome-ignore lint/a11y/useValidAnchor: a real link to the form, it also fills in the place */}
          <a href="#inspection" onClick={() => setAbout(chosen)}>
            Book a look
          </a>
        </div>
        <div className={s.picture}>
          <p>{place.repair}</p>
          <Close id={chosen} done={done} />
        </div>
      </div>
    </section>
  );
}
