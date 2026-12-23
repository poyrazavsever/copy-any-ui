"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type CSSProperties, type PointerEvent, useRef, useState } from "react";
import { houses } from "./houses";
import s from "./realestate.module.css";

/** One sharp house in the middle, its neighbours blurred. Drag, arrow keys, buttons or a tap. */
export function Listings() {
  const [at, setAt] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; dx: number } | null>(null);
  const n = houses.length;
  const go = (d: number) => setAt((v) => (v + d + n) % n);
  const offset = (i: number) => {
    const d = (((i - at) % n) + n) % n;
    return d > n / 2 ? d - n : d;
  };
  const pull = (px: number) => track.current?.style.setProperty("--pull", `${px}px`);

  const down = (e: PointerEvent) => {
    if (e.button) return;
    drag.current = { x: e.clientX, dx: 0 };
  };
  const move = (e: PointerEvent) => {
    if (!drag.current) return;
    drag.current.dx = e.clientX - drag.current.x;
    if (Math.abs(drag.current.dx) > 6 && !track.current?.hasAttribute("data-drag")) {
      track.current?.setAttribute("data-drag", "");
      track.current?.setPointerCapture(e.pointerId);
    }
    pull(drag.current.dx);
  };
  const up = () => {
    const dx = drag.current?.dx ?? 0;
    drag.current = null;
    track.current?.removeAttribute("data-drag");
    pull(0);
    if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
  };

  return (
    <section className={s.houses} id="houses" aria-labelledby="houses-title">
      <div className={s.housesHead}>
        <h2 id="houses-title">
          Five with their
          <br />
          lights on now
        </h2>
        <p>The other six are being surveyed. Ask and we will tell you which, and what we found.</p>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: arrow keys are a shortcut, the buttons below do the same */}
      {/* biome-ignore lint/a11y/useSemanticElements: a carousel group, not a form fieldset */}
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Houses for sale"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        <ul
          className={s.track}
          ref={track}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          {houses.map((h, i) => {
            const o = offset(i);
            return (
              <li
                key={h.id}
                data-at={o}
                style={{ "--o": o } as CSSProperties}
                aria-hidden={o !== 0}
              >
                {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                <img
                  src={`/blocks/realestate/${h.id}.webp`}
                  alt={h.alt}
                  width={1200}
                  height={700}
                  draggable={false}
                />
                <div className={s.facts}>
                  <h3>{h.name}</h3>
                  <p className={s.price}>{h.price}</p>
                  <p>{h.text}</p>
                  <p>{h.size}</p>
                </div>
                {o !== 0 && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`Show ${h.name}`}
                    onClick={() => setAt(i)}
                  />
                )}
              </li>
            );
          })}
        </ul>
        <div className={s.controls}>
          <button type="button" aria-label="Previous house" onClick={() => go(-1)}>
            <ArrowLeft aria-hidden />
          </button>
          <span aria-live="polite">
            {houses[at].name}, {at + 1} of {n}
          </span>
          <button type="button" aria-label="Next house" onClick={() => go(1)}>
            <ArrowRight aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
