"use client";

import { Pause, Play } from "lucide-react";
import type { ReactNode } from "react";
import s from "./apartment-building.module.css";
import { useHour } from "./home";
import { clock, FIRST_HOUR, LAST_HOUR, skyWords } from "./sun";

const marks = [6, 9, 12, 15, 18, 21];
const share = (hour: number) => ((hour - FIRST_HOUR) / (LAST_HOUR - FIRST_HOUR)) * 100;

/** Stretches of sun, lined up with the slider below them. */
export function SunBand({ label, spans }: { label: string; spans: [number, number][] }) {
  const words = spans.map(([a, b]) => `${clock(a)} to ${clock(b)}`).join(", ") || "no direct sun";
  return (
    <div className={s.band}>
      <p>
        {label} <span>{words}</span>
      </p>
      <div className={s.bandTrack} aria-hidden="true">
        {spans.map(([a, b]) => (
          <i key={a} style={{ left: `${share(a)}%`, width: `${share(b) - share(a)}%` }} />
        ))}
      </div>
    </div>
  );
}

export function HourSlider({ label, children }: { label: string; children?: ReactNode }) {
  const { hour, playing, setHour, toggle } = useHour();
  const dark = hour > 20.75;
  return (
    <div className={s.hours}>
      <button
        type="button"
        className={s.play}
        onClick={toggle}
        aria-label={playing ? "Pause the day" : "Play the whole day"}
      >
        {playing ? <Pause aria-hidden /> : <Play aria-hidden className={s.playIcon} />}
      </button>
      <p className={s.time}>
        <b>{clock(hour)}</b>
        <span>{skyWords(hour)}</span>
      </p>
      <div className={s.track}>
        {children}
        <input
          type="range"
          min={FIRST_HOUR}
          max={LAST_HOUR}
          step={0.25}
          value={Math.round(hour * 4) / 4}
          data-dark={dark}
          aria-label={label}
          aria-valuetext={`${clock(hour)}, ${skyWords(hour)}`}
          onChange={(e) => setHour(Number(e.target.value))}
        />
        <div className={s.marks} aria-hidden="true">
          {marks.map((m) => (
            <span key={m} style={{ left: `${share(m)}%` }}>
              {m}.00
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
