"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { clock, heightAt, length, RIDGE } from "./data";
import s from "./guided-hikes.module.css";
import { toPath, trace } from "./profile";
import { Walker } from "./walker";

const SCALE = { km: length(RIDGE), low: 1560, high: 2420 };
const POINTS = trace(RIDGE.line, SCALE);
const FROM = 1.4;
const REST = 3.9;

/** The photo is cut by the real height line of the ridge; the walker stands on it and can be dragged. */
export function HeroLine() {
  const [km, setKm] = useState(FROM);
  const touched = useRef(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setKm(REST);
      return;
    }
    let frame = 0;
    let gone = 0;
    let last = 0;
    const walk = (now: number) => {
      if (touched.current) return;
      gone += last ? Math.min(50, now - last) : 0;
      last = now;
      const t = Math.min(1, gone / 4200);
      setKm(FROM + (REST - FROM) * (1 - (1 - t) ** 2));
      if (t < 1) frame = requestAnimationFrame(walk);
    };
    const wait = setTimeout(() => {
      frame = requestAnimationFrame(walk);
    }, 700);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(frame);
    };
  }, []);

  const metres = heightAt(RIDGE.line, km);
  const at = {
    "--x": km / SCALE.km,
    "--y": 1 - (metres - SCALE.low) / (SCALE.high - SCALE.low),
  } as CSSProperties;

  return (
    <div className={s.cut} style={at}>
      <div
        className={s.photo}
        style={{
          clipPath: `polygon(${POINTS.map(
            ([x, y]) => `calc(${x / 1000} * (100% - var(--spine))) calc(${y / 1000} * var(--rise))`,
          ).join(",")},100% var(--rise),100% 100%,0 100%)`,
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
        <img
          src="/blocks/guided-hikes/wall.webp"
          alt="A grey rock wall above green slopes, a small hut and a turquoise lake"
          width={1700}
          height={1050}
        />
      </div>
      <div className={s.track}>
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
          <path d={toPath(POINTS)} className={s.line} />
        </svg>
        <div className={s.stand}>
          <p aria-hidden="true">
            <b>{clock(km)}</b>
            {Math.round(metres / 10) * 10} m
          </p>
          <Walker km={km} />
        </div>
        <input
          type="range"
          min={0}
          max={SCALE.km}
          step={0.1}
          value={km}
          aria-label="Walk along Serenna Ridge"
          aria-valuetext={`Kilometre ${km.toFixed(1)}, ${Math.round(metres)} metres, ${clock(km)}`}
          onChange={(e) => {
            touched.current = true;
            setKm(Number(e.target.value));
          }}
        />
      </div>
      <span className={s.drop} />
    </div>
  );
}
