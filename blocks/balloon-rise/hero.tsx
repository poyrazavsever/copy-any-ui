"use client";

import { ArrowUp, Flame } from "lucide-react";
import { type CSSProperties, useCallback, useRef, useState } from "react";
import s from "./balloon-rise.module.css";
import { Booking } from "./booking";
import { CEILING, winds } from "./flight";
import { type Place, useFlight } from "./use-flight";

const says: Record<Place, string> = {
  air: "Hold for flame",
  meadow: "You made it",
  river: "That is the river",
  field: "Down in a field",
};
const then: Record<Place, string> = {
  air: "Let go and you sink",
  meadow: "Hold to go up again",
  river: "It floats. Hold to leave",
  field: "Hold to go up again",
};

export function Hero({ style }: { style: CSSProperties }) {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const booking = useRef<HTMLDialogElement>(null);
  const [arrived, setArrived] = useState(false);
  const open = useCallback((byAir: boolean) => {
    setArrived(byAir);
    if (!booking.current?.open) booking.current?.showModal();
  }, []);
  const land = useCallback(() => open(true), [open]);
  const { place, layer, guided, burn, guide } = useFlight({ stage, canvas, onMeadow: land });

  return (
    <section
      ref={stage}
      className={s.root}
      style={style}
      data-view="low"
      aria-labelledby="balloon-title"
    >
      <div className={s.picture} aria-hidden="true">
        {/* biome-ignore lint/performance/noImgElement: our own drawn stills */}
        <img src="/blocks/balloon-rise/low.webp" alt="" className={s.land} data-is="low" />
        {/* biome-ignore lint/performance/noImgElement: our own drawn stills */}
        <img
          src="/blocks/balloon-rise/middle.webp"
          alt=""
          className={s.land}
          data-is="middle"
          loading="lazy"
        />
        {/* biome-ignore lint/performance/noImgElement: our own drawn stills */}
        <img
          src="/blocks/balloon-rise/high.webp"
          alt=""
          className={s.land}
          data-is="high"
          loading="lazy"
        />
        {/* biome-ignore lint/performance/noImgElement: our own drawn stills */}
        <img
          src="/blocks/balloon-rise/meadow.webp"
          alt=""
          className={s.land}
          data-is="meadow"
          loading="lazy"
        />
        {/* biome-ignore lint/performance/noImgElement: our own drawn stills */}
        <img src="/blocks/balloon-rise/balloon.webp" alt="" className={s.balloon} />
        <canvas ref={canvas} />
        <span className={s.pin} data-hud="pin">
          Meadow
        </span>
      </div>

      <header className={s.bar}>
        <p className={s.brand}>Dewpoint</p>
        <button type="button" className={s.book} onClick={() => open(false)}>
          Book a morning
        </button>
      </header>

      <div className={s.words}>
        <h1 id="balloon-title">Lighter than morning</h1>
        <p>
          We take eight people up at sunrise. Nobody can steer a balloon, so you climb until the
          wind goes your way.
        </p>
      </div>

      <div className={s.ladder} aria-hidden="true">
        <ol>
          {winds.map((w, i) => (
            <li
              key={w.name}
              data-here={i === layer || undefined}
              style={
                {
                  "--from": w.from / CEILING,
                  "--to": (winds[i + 1]?.from ?? CEILING) / CEILING,
                  "--turn": `${w.turn}deg`,
                } as CSSProperties
              }
            >
              <ArrowUp />
              <span>{w.name}</span>
            </li>
          ))}
        </ol>
        <p>
          <span data-hud="height">170 m</span>
        </p>
      </div>
      <p className={s.hidden} role="status">
        {place === "air" ? `Wind here: ${winds[layer].name.toLowerCase()}` : says[place]}
      </p>

      <div className={s.plate}>
        <button
          type="button"
          className={s.burner}
          aria-label="Burner. Hold to climb, let go to sink."
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            burn(true);
          }}
          onPointerUp={() => burn(false)}
          onPointerCancel={() => burn(false)}
          onLostPointerCapture={() => burn(false)}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.repeat || (e.key !== " " && e.key !== "Enter")) return;
            e.preventDefault();
            burn(true);
          }}
          onKeyUp={() => burn(false)}
          onBlur={() => burn(false)}
        >
          <Flame aria-hidden="true" />
        </button>
        <div className={s.say}>
          <p>
            <b data-air={(place === "air" && !guided) || undefined}>
              {guided ? "The pilot has it" : says[place]}
              <i>Press for flame</i>
            </b>
            <span data-air={(place === "air" && !guided) || undefined}>
              {guided ? "Hold to take over" : then[place]}
              <i>Each press finds another wind</i>
            </span>
          </p>
          <p>
            <b>To the meadow</b>
            <span data-hud="way">2.5 km, ahead, to the left</span>
          </p>
          {place === "meadow" ? (
            <button type="button" onClick={() => open(true)}>
              Book this for real
            </button>
          ) : (
            <button type="button" disabled={guided} onClick={guide}>
              Land me there
            </button>
          )}
        </div>
      </div>

      <Booking ref={booking} arrived={arrived} />
    </section>
  );
}
