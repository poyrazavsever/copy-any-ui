"use client";

import { type PointerEvent, useRef, useState } from "react";
import { useBooth } from "./booth";
import s from "./cinema.module.css";
import { type FilmId, films } from "./data";
import { SHEET_NUMBERS } from "./round";

/*
 * A real thin lens. The slide stands at x = 0, the screen at x = SCREEN and the lens at u.
 * The picture of the slide forms at v behind the lens, 1/f = 1/u + 1/v; where v misses the
 * screen, every point becomes a disc and the picture goes soft.
 */
const SCREEN = 920;
const F = 160;
const NEAR = 172;
const FAR = 290;
const SLIDE = 62;
const LENS = 78;

const solve = (u: number) => {
  const v = (F * u) / (u - F);
  const d = SCREEN - u;
  return { v, d, miss: Math.abs(d / v - 1) * LENS, scale: d / u };
};

function Scene({ film }: { film: FilmId }) {
  return SHEET_NUMBERS.map((i) => (
    <use key={i} href={`#cinema-${film}-${i}`} width="800" height="800" />
  ));
}

export function Focus() {
  const { film } = useBooth();
  const [u, setU] = useState(252);
  const svg = useRef<SVGSVGElement>(null);
  const from = useRef<{ id: number; x: number; u: number } | null>(null);
  const id = films[film].id;
  const { v, d, miss, scale } = solve(u);
  const r1 = (n: number) => Math.round(n * 10) / 10;

  // two bundles of light, from the top and from the foot of the slide
  const bundle = (y: number) => {
    const image = (-y * v) / u;
    return [-LENS, 0, LENS]
      .map((h) => {
        const end = h + ((image - h) * d) / v;
        return `M0 ${y}L${u} ${h}L${SCREEN} ${r1(end)}`;
      })
      .join("");
  };
  const big = SLIDE * scale;
  const say =
    miss < 3
      ? "Sharp. Leave it there."
      : d < v
        ? "Too close to the slide."
        : "Too far from the slide.";

  const down = (e: PointerEvent<SVGGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    from.current = { id: e.pointerId, x: e.clientX, u };
  };
  const move = (e: PointerEvent<SVGGElement>) => {
    const f = from.current;
    if (!f || f.id !== e.pointerId || !svg.current) return;
    const k = svg.current.viewBox.baseVal.width / svg.current.getBoundingClientRect().width;
    setU(Math.round(Math.max(NEAR, Math.min(FAR, f.u + (e.clientX - f.x) * k))));
  };

  return (
    <section className={s.focus} aria-labelledby="focus-title">
      <div className={s.focusText}>
        <h2 id="focus-title">Somebody up there is turning a lens</h2>
        <p>
          There is no server room. A person slides the picture in upside down, the lens turns it
          over, and then they nudge the glass until it is sharp. Have a go.
        </p>
      </div>
      <svg
        ref={svg}
        className={s.rays}
        viewBox="-130 -270 1180 540"
        role="img"
        aria-label={`Light from a slide through a lens onto a screen. ${say}`}
      >
        <defs>
          <clipPath id="cinema-slide-clip">
            <circle cx="400" cy="400" r="400" />
          </clipPath>
          <filter id="cinema-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={r1(Math.min(60, miss * 0.5))} />
          </filter>
        </defs>
        <path className={s.axis} d={`M-70 0H${SCREEN}`} />
        <g className={s.rayLines}>
          <path d={bundle(-SLIDE)} />
          <path d={bundle(SLIDE)} />
        </g>
        <circle className={s.lampGlow} cx="-70" cy="0" r="17" />
        <g
          transform={`translate(0 0) rotate(180) scale(.42 1) scale(${r1((SLIDE / 400) * 1000) / 1000}) translate(-400 -400)`}
        >
          <g clipPath="url(#cinema-slide-clip)">
            <Scene film={id} />
          </g>
        </g>
        <g
          transform={`translate(${SCREEN} 0) scale(.5 1) scale(${r1((big / 400) * 1000) / 1000}) translate(-400 -400)`}
        >
          <g clipPath="url(#cinema-slide-clip)">
            <g filter={miss > 1.5 ? "url(#cinema-soft)" : undefined}>
              <Scene film={id} />
            </g>
          </g>
        </g>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: the slider below does the same by keyboard */}
        <g
          className={s.lensGlass}
          transform={`translate(${u} 0)`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={() => {
            from.current = null;
          }}
          onPointerCancel={() => {
            from.current = null;
          }}
        >
          <rect x="-40" y="-110" width="80" height="220" fill="transparent" />
          <path d={`M0 ${-LENS - 14}C22 -34 22 34 0 ${LENS + 14}C-22 34-22-34 0 ${-LENS - 14}Z`} />
        </g>
      </svg>
      <div className={s.focusBar}>
        <label>
          <span>Focus</span>
          <input
            type="range"
            min={NEAR}
            max={FAR}
            step={1}
            value={u}
            aria-valuetext={say}
            onChange={(e) => setU(Number(e.target.value))}
          />
        </label>
        <output aria-live="polite">{say}</output>
      </div>
    </section>
  );
}
