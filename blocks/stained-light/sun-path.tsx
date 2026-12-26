import type { CSSProperties, Ref } from "react";
import { clock, concerts, DAWN, DUSK, height } from "./day";
import s from "./stained-light.module.css";

const TOP = 57;
const across = (hour: number) => ((hour - DAWN) / (DUSK - DAWN)) * 100;
const down = (hour: number) => 100 - (height(hour) / TOP) * 100;

const curve = Array.from({ length: 61 }, (_, i) => DAWN + ((DUSK - DAWN) * i) / 60)
  .map((h, i) => `${i ? "L" : "M"}${across(h).toFixed(2)} ${down(h).toFixed(2)}`)
  .join("");

/** The sun has a weight on its curve: this is the same curve as keyframes, read at --at. */
const steps = Array.from({ length: 21 }, (_, i) => DAWN + ((DUSK - DAWN) * i) / 20);
const ride = `@keyframes fennel-sun{${steps
  .map((h, i) => `${i * 5}%{left:${across(h).toFixed(2)}%;top:${down(h).toFixed(2)}%}`)
  .join("")}}`;

export function SunPath({
  ref,
  hour,
  now,
  go,
  start,
}: {
  ref: Ref<HTMLDivElement>;
  hour: number;
  now: number;
  go: (hour: number) => void;
  start: number;
}) {
  return (
    <div
      ref={ref}
      className={s.path}
      style={{ "--from": DAWN, "--span": DUSK - DAWN, "--at": start } as CSSProperties}
    >
      <style>{ride}</style>
      <div className={s.arc}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={curve} />
        </svg>
        {concerts.map((c) => (
          <i key={c.time} style={{ left: `${across(c.hour)}%`, top: `${down(c.hour)}%` }} />
        ))}
        <input
          type="range"
          min={DAWN}
          max={DUSK}
          step={0.05}
          value={hour}
          onChange={(e) => go(Number(e.target.value))}
          aria-label="The sun"
          aria-valuetext={`${clock(hour)}, ${concerts[now].title}`}
        />
        <span className={s.sun} style={{ animationName: "fennel-sun" }} aria-hidden="true">
          <output>{clock(start)}</output>
        </span>
      </div>
      <ul>
        {concerts.map((c, i) => (
          <li key={c.time} style={{ left: `${across(c.hour)}%` }}>
            <button
              type="button"
              onClick={() => go(c.hour)}
              aria-current={i === now ? "time" : undefined}
              aria-label={`${c.time}, ${c.title}`}
            >
              {c.time}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
