"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { BALL, CLOSE, clock, heightOf, LONG, OPEN, stepAt, steps, xAt } from "./day";
import s from "./kindergarten.module.css";
import { frames } from "./scenes";
import type { Track } from "./track";

const START = 10 * 60 + 15;
const [l, r, d, u] = frames.day.box;
const across = (x: number) => `${((x - l) / (r - l)) * 100}%`;

export function Day() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<Track | null>(null);
  const [minute, setMinute] = useState(START);
  const [live, setLive] = useState(false);
  const step = stepAt(minute);

  useEffect(() => {
    const [view, box] = [canvas.current, scroller.current];
    if (!view || !box) return;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("./track").then(({ Track }) => {
          if (gone) return;
          try {
            const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
            track.current = new Track(view, calm, START, (part) => {
              // On a small screen the path is wider than the page and follows the ball.
              const spare = box.scrollWidth - box.clientWidth;
              if (spare > 0) box.scrollLeft = part * box.scrollWidth - box.clientWidth / 2;
            });
            setLive(true);
          } catch {
            // No WebGL: the picture of the path stays and the ball is moved by CSS.
          }
        });
      },
      { rootMargin: "300px" },
    );
    near.observe(view);
    const lost = () => setLive(false);
    view.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true;
      near.disconnect();
      view.removeEventListener("webglcontextlost", lost);
      track.current?.close();
      track.current = null;
    };
  }, []);

  useEffect(() => {
    track.current?.set(minute);
    const box = scroller.current;
    if (!live && box && box.scrollWidth > box.clientWidth)
      box.scrollLeft = (xAt(minute) / LONG) * box.scrollWidth - box.clientWidth / 2;
  }, [minute, live]);

  const x = Math.min(LONG - BALL, Math.max(BALL, xAt(minute)));
  const ball = {
    left: across(x),
    bottom: `${((heightOf(step) - 0.05 - d) / (u - d)) * 100}%`,
    width: `${(1.1 / (r - l)) * 100}%`,
  } as CSSProperties;

  return (
    <section className={s.day} id="day" aria-labelledby="day-title">
      <div className={s.dayText}>
        <h2 id="day-title">The higher the block, the louder the house</h2>
        <div className={s.now} aria-live="polite">
          <p className={s.clock}>{clock(minute)}</p>
          <div>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </div>
        </div>
      </div>

      <div className={s.path}>
        <div className={s.scroller} ref={scroller}>
          <div className={s.pathInner}>
            {/* biome-ignore lint/performance/noImgElement: plain local webp under the canvas */}
            <img
              src="/blocks/kindergarten/day.webp"
              alt=""
              width={2040}
              height={550}
              data-live={live || undefined}
            />
            {/* biome-ignore lint/performance/noImgElement: the ball for pages without WebGL */}
            <img
              className={s.marble}
              src="/blocks/kindergarten/marble.webp"
              alt=""
              width={120}
              height={120}
              style={ball}
              data-live={live || undefined}
            />
            <canvas ref={canvas} data-live={live || undefined} />
            <ol className={s.hours}>
              {steps.map((one) => (
                <li
                  key={one.title}
                  style={{
                    left: across(xAt(one.from)),
                    width: `${((one.to - one.from) / 30 / (r - l)) * 100}%`,
                  }}
                >
                  <button
                    type="button"
                    aria-pressed={one === step}
                    aria-label={`${clock(one.from)}, ${one.title}`}
                    onClick={() => setMinute((one.from + one.to) / 2)}
                  >
                    {clock(one.from)}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <input
          type="range"
          min={OPEN}
          max={CLOSE}
          step={5}
          value={minute}
          aria-label="Time of day"
          aria-valuetext={`${clock(minute)}, ${step.title}`}
          style={{ left: across(0), width: `${(LONG / (r - l)) * 100}%` }}
          onChange={(e) => setMinute(Number(e.target.value))}
        />
      </div>
    </section>
  );
}
