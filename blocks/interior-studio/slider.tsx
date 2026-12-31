"use client";

import { MoveHorizontal } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { Drawing } from "./drawing";
import s from "./interior-studio.module.css";

const REST = 46;

/** The plan draws itself, then the photo fills in behind the lines. Touching the handle ends the show at once. */
export function Slider() {
  const box = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [at, setAt] = useState(REST);
  const [show, setShow] = useState<"still" | "lines" | "photo">("still");

  const stop = useCallback(() => {
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
  }, []);

  const play = useCallback(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stop();
    setShow("lines");
    timers.current = [
      window.setTimeout(() => {
        setAt(REST);
        setShow("photo");
      }, 3100),
      window.setTimeout(() => setShow("still"), 5000),
    ];
  }, [stop]);

  useEffect(() => {
    if (!box.current) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        play();
      },
      { threshold: 0.45 },
    );
    seen.observe(box.current);
    return () => {
      seen.disconnect();
      stop();
    };
  }, [play, stop]);

  return (
    <section className={s.compare} id="plan" aria-labelledby="plan-title">
      <div className={s.compareText}>
        <h2 id="plan-title">First as a line, then as a room</h2>
        <p>
          You see the drawing before anything is ordered. Drag across to compare it with the living
          room as it stands today.
        </p>
      </div>
      <div
        ref={box}
        className={s.box}
        data-show={show}
        style={{ "--at": show === "lines" ? 100 : at } as CSSProperties}
      >
        <Drawing />
        {/* biome-ignore lint/performance/noImgElement: plain local webp */}
        <img
          src="/blocks/interior-studio/room.webp"
          alt="Living room with a green sofa, a low wooden table, two armchairs and a brass arc lamp"
          width={1600}
          height={1066}
        />
        <span className={s.handle} aria-hidden="true">
          <MoveHorizontal size={22} strokeWidth={1.75} />
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={at}
          aria-label="Compare the drawing with the photo"
          aria-valuetext={`Drawing ${at} percent, photo ${100 - at} percent`}
          onChange={(e) => {
            stop();
            setShow("still");
            setAt(Number(e.target.value));
          }}
        />
      </div>
      <button type="button" className={s.quiet} onClick={play}>
        Draw it again
      </button>
    </section>
  );
}
