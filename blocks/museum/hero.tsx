"use client";

import { type CSSProperties, type KeyboardEvent, useCallback, useRef, useState } from "react";
import { unitAt } from "./lens-scale";
import s from "./museum.module.css";
import { useLens } from "./use-lens";

const stops = ["A drop of water", "One skeleton", "One spine"];
const stills = [
  "/blocks/museum/hero-drop.webp",
  "/blocks/museum/spumellaria.webp",
  "/blocks/museum/hero-spine.webp",
];

/** One unit of the model is 0.07 mm, one CSS pixel about 0.265 mm. */
const enlarged = (zoom: number, width: number) => {
  const times = (unitAt(zoom, width) * 0.2646) / 0.07;
  const step = 10 ** Math.max(1, Math.floor(Math.log10(times)) - 1);
  return Math.round(times / step) * step;
};
const lengths = [1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01];

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLButtonElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const [zoom, setZoom] = useState(1);

  const read = useCallback((z: number, width: number) => {
    if (!number.current || !bar.current || !label.current) return;
    const perMm = unitAt(z, width) / 0.07;
    const length = lengths.find((l) => l * perMm <= 130) ?? 0.01;
    number.current.textContent = enlarged(z, width).toLocaleString("en-GB");
    bar.current.style.transform = `scaleX(${(length * perMm) / 130})`;
    label.current.textContent = `${length} mm`;
    slider.current?.setAttribute(
      "aria-valuetext",
      `${stops[Math.round(z)]}, ${number.current.textContent} times larger`,
    );
  }, []);

  const { lens, live, turn } = useLens({
    canvas,
    frame,
    form: "spumellaria",
    drop: true,
    onScale: read,
  });

  const go = (z: number) => {
    setZoom(z);
    if (lens.current) lens.current.setZoom(z);
    else if (frame.current) read(z, frame.current.clientWidth);
  };
  const settle = () => {
    const near = Math.round(zoom);
    if (Math.abs(near - zoom) < 0.09) go(near);
  };
  const keys = (e: KeyboardEvent) => {
    const by = ({ ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 } as const)[
      e.key as "ArrowUp"
    ];
    const jump = { PageUp: Math.floor(zoom + 1.01), PageDown: Math.ceil(zoom - 1.01) }[
      e.key as "PageUp"
    ];
    if (by === undefined && jump === undefined) return;
    e.preventDefault();
    const z = by === undefined ? (jump as number) : zoom + by;
    go(Math.min(2, Math.max(0, Math.round(z * 10) / 10)));
  };

  return (
    <section className={s.hero} aria-labelledby="mote-title">
      <div className={s.view} aria-hidden="true">
        <div className={s.stills}>
          {stills.map((src, i) => {
            const off = zoom - i;
            const style = {
              opacity: Math.max(0, 1 - Math.abs(off) * 1.8),
              filter: off ? `blur(${Math.min(1, Math.abs(off)) * 26}px)` : undefined,
              scale: `${3 ** off}`,
            } as CSSProperties;
            return (
              <img key={src} src={src} alt="" style={style} data-wide={i === 2 || undefined} />
            );
          })}
        </div>
        <canvas ref={canvas} className={s.canvas} data-live={live || undefined} />
        <span className={s.scrim} />
      </div>

      <button
        ref={frame}
        type="button"
        className={s.frame}
        aria-label="Glass skeleton of a radiolarian. Drag it or use the arrow keys to turn it."
        {...turn}
      />

      <div className={s.heroText}>
        <h1 id="mote-title">
          <span>
            <span>Too small</span> <span>to see.</span>
          </span>{" "}
          <span>
            <span>Come and</span> <span>look.</span>
          </span>
        </h1>
        <p>
          Mote is a museum on the harbour in Kirkwall, Orkney, for sea creatures no bigger than a
          grain of salt.
        </p>
        <a className={s.button} href="#visit">
          Book a time
        </a>
      </div>

      <div className={s.scope}>
        <p className={s.reading}>
          <span className={s.times}>
            <i>×</i>
            <span ref={number}>890</span>
          </span>
          <span className={s.ruler}>
            <span ref={bar} />
            <span ref={label}>0.1 mm</span>
          </span>
        </p>
        <div className={s.zoom} style={{ "--at": zoom / 2 } as CSSProperties}>
          <input
            ref={slider}
            type="range"
            min={0}
            max={2}
            step={0.005}
            value={zoom}
            aria-label="Magnification"
            aria-valuetext="One skeleton"
            onChange={(e) => go(Number(e.target.value))}
            onPointerUp={settle}
            onKeyDown={keys}
          />
          <div className={s.stops}>
            {stops.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={Math.round(zoom) === i}
                onClick={() => go(i)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
