"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { clock, TUESDAY } from "./care";
import s from "./home-care.module.css";

const FROM = 7;
const TO = 22;
const place = (h: number) => `${(((h - FROM) / (TO - FROM)) * 100).toFixed(2)}%`;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* Where the light is at a given hour: everything the photo needs, from 0 to 1. */
const light = (h: number) =>
  ({
    "--dawn": clamp((9 - h) / 2).toFixed(3),
    "--sun": (clamp((h - 7) / 1.5) * clamp((17.5 - h) / 3)).toFixed(3),
    "--move": clamp((h - 7) / 10).toFixed(3),
    "--gold": (clamp((h - 14.5) / 2.5) * clamp((20 - h) / 1.8)).toFixed(3),
    "--night": clamp((h - 17.5) / 3).toFixed(3),
  }) as CSSProperties;

export function Day() {
  const [hour, setHour] = useState(8);
  const held = useRef(false);
  const room = useRef<HTMLDivElement>(null);

  /* Scrolling moves the day on, until somebody takes the line in hand. */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    const read = () => {
      id = 0;
      const el = room.current;
      if (!el || held.current) return;
      const top = el.getBoundingClientRect().top + scrollY;
      const p = clamp(scrollY / (top + el.offsetHeight * 0.55));
      setHour(Math.round((8 + p * 13) * 12) / 12);
    };
    const on = () => {
      if (!id) id = requestAnimationFrame(read);
    };
    addEventListener("scroll", on, { passive: true });
    return () => {
      removeEventListener("scroll", on);
      cancelAnimationFrame(id);
    };
  }, []);

  const now = TUESDAY.find((v) => hour >= v.at && hour < v.at + v.min / 60);
  const next = TUESDAY.find((v) => v.at > hour);
  const line = now
    ? `${now.name}. ${now.text}.`
    : next
      ? `A quiet hour. The next visit is at ${clock(next.at)}.`
      : "Lights out. Somebody comes again at 8:00.";

  return (
    <div className={s.dayBlock} ref={room}>
      <div className={s.room} style={light(hour)}>
        <div className={s.scene}>
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/home-care/room.webp"
            alt="A bright living room with a green sofa, two armchairs, a tall lamp and a window on the right"
            width={1600}
            height={1066}
          />
          <i className={s.dawn} />
          <i className={s.sun} />
          <i className={s.gold} />
          <i className={s.night} />
          <i className={s.lamp} />
        </div>
        <p className={s.caption}>
          <b>{clock(hour)}</b>
          <span>{line}</span>
        </p>
      </div>
      <div className={s.line}>
        <div className={s.track}>
          <i className={s.past} style={{ width: place(hour) }} />
          {TUESDAY.map((v) => (
            <span
              key={v.id}
              className={s.visit}
              data-on={hour >= v.at || undefined}
              style={{ left: place(v.at), width: `${(v.min / 60 / (TO - FROM)) * 100}%` }}
            />
          ))}
          <i className={s.knob} style={{ left: place(hour) }} />
          <input
            type="range"
            min={FROM}
            max={TO}
            step={0.25}
            value={hour}
            aria-label="Time of day"
            aria-valuetext={`${clock(hour)}. ${line}`}
            onChange={(e) => {
              held.current = true;
              setHour(+e.target.value);
            }}
          />
        </div>
        <ol className={s.visits}>
          {TUESDAY.map((v) => (
            <li key={v.id} style={{ left: place(v.at) }} data-on={hour >= v.at || undefined}>
              <b>{clock(v.at)}</b>
              <span>{v.name}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
