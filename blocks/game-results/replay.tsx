"use client";

import { Pause, Play } from "lucide-react";
import { type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./game-results.module.css";
import {
  along,
  best,
  bestLap,
  clock,
  type Driver,
  driven,
  drivers,
  END,
  LAPS,
  lapStart,
  reached,
  seconds,
  standing,
  total,
  you,
} from "./race";
import { nearest, spot, TRACK, trackPath } from "./track";

const speeds = [1, 4, 10];
const HULL = "M-12-3C-11-5.5-7-6-2-5.5L7-4C11-3 13-1.5 13 0S11 3 7 4L-2 5.5C-7 6-11 5.5-12 3Z";
const mineBest = best(you);
const line = spot(0);

const put = (part: number, side = 0) => {
  const at = spot(part, side);
  return `translate(${at.x.toFixed(2)} ${at.y.toFixed(2)}) rotate(${at.turn.toFixed(1)})`;
};

/** A car from above, 25 units long, nose to the right. */
function Top({ d }: { d: Driver }) {
  return (
    <>
      <path d="M-9-7.5H-3V7.5H-9ZM4-7H9V7H4Z" fill="var(--sec-fg)" />
      <path d={HULL} fill={d.colour} stroke="var(--sec-fg)" strokeWidth="1.2" />
      <circle cx="-2" r="2.8" fill={d.ink} />
      <path d="M-9-3.2L6-2.6" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.3" />
    </>
  );
}

/** The track, the clock and the order. `lapRun` counts up to show the best lap once more. */
export function Replay({ lapRun }: { lapRun: number }) {
  const [time, setTime] = useState(END);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(4);
  /** Milliseconds into the best lap when it is shown alone, or null. */
  const [solo, setSolo] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const hold = useRef<{ part: number; far: number } | null>(null);
  const rows = useMemo(() => standing(time), [time]);
  const alone = solo !== null;

  useEffect(() => {
    if (!playing && !alone) return;
    let frame = 0;
    let last = 0;
    let shown = true;
    const seen = new IntersectionObserver(([e]) => {
      shown = e.isIntersecting;
      last = 0;
      cancelAnimationFrame(frame);
      if (shown) frame = requestAnimationFrame(tick);
    });
    const tick = (now: number) => {
      const dt = last ? Math.min(60, now - last) : 16;
      last = now;
      if (alone) setSolo((v) => (v === null || v + dt * 3.2 >= mineBest ? null : v + dt * 3.2));
      else setTime((t) => Math.min(END, t + dt * speed));
      frame = requestAnimationFrame(tick);
    };
    if (svg.current) seen.observe(svg.current);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
    };
  }, [playing, alone, speed]);

  useEffect(() => {
    if (time >= END) setPlaying(false);
  }, [time]);

  const showLap = useCallback(() => {
    setPlaying(false);
    // Without movement: the moment just before you finished that lap.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return setTime(lapStart(you, bestLap + 1) - 10);
    setTime(END);
    setSolo(0);
  }, []);
  useEffect(() => {
    if (lapRun && !matchMedia("(prefers-reduced-motion: reduce)").matches) showLap();
  }, [lapRun, showLap]);

  const seek = (t: number) => {
    setSolo(null);
    setPlaying(false);
    setTime(Math.max(0, Math.min(END, t)));
  };

  const where = (e: PointerEvent) => {
    const m = svg.current?.getScreenCTM();
    return m ? nearest((e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d) : null;
  };
  /** Take hold of your own car, in the lap it is in now. */
  const grab = (e: PointerEvent<SVGElement>) => {
    const at = where(e);
    if (!at) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const now = Math.min(LAPS - 0.001, Math.max(0, driven(you, time)));
    const far = Math.floor(now) + at.part;
    hold.current = { part: at.part, far };
    seek(reached(you, far));
  };
  const pull = (e: PointerEvent<SVGElement>) => {
    const h = hold.current;
    const at = h && where(e);
    if (!h || !at) return;
    let by = at.part - h.part;
    if (by > 0.5) by -= 1;
    if (by < -0.5) by += 1;
    // A finger that cuts across the middle would jump half a lap.
    if (Math.abs(by) > 0.22) return;
    h.part = at.part;
    h.far = Math.max(0, Math.min(LAPS, h.far + by));
    seek(h.far >= LAPS ? END : reached(you, h.far));
  };
  const drop = () => {
    hold.current = null;
  };

  const lap = Math.min(LAPS, Math.floor(Math.max(0, driven(you, time))) + 1);
  const home = time >= total(you);
  const inLap = time - lapStart(you, lap - 1);
  /** Your best lap drives along as an outline, as long as you are not on it. */
  const ghost =
    !alone && !home && inLap > 0 && inLap < mineBest && lap - 1 !== bestLap
      ? along(inLap / mineBest)
      : null;

  const said = alone
    ? `Lap ${bestLap + 1}, your best`
    : home
      ? "All home"
      : lap - 1 === bestLap
        ? `Lap ${lap}, your best`
        : `Lap ${lap} of ${LAPS}`;

  return (
    <div className={s.replay}>
      <svg ref={svg} className={s.track} viewBox={`0 0 ${TRACK.w} ${TRACK.h}`} aria-hidden="true">
        <path d={trackPath} className={s.field} />
        <path d={trackPath} className={s.curb} />
        <path d={trackPath} className={s.curbDash} />
        <path d={trackPath} className={s.road} />
        <g
          transform={`translate(${line.x.toFixed(2)} ${line.y.toFixed(2)}) rotate(${line.turn.toFixed(1)})`}
        >
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <rect
              key={i}
              x={(i % 2) * 6 - 6}
              y={(i >> 1) * 6.8 - 17}
              width="6"
              height="6.8"
              className={(i + (i >> 1)) % 2 ? s.checkA : s.checkB}
            />
          ))}
        </g>
        {alone && (
          <path
            d={trackPath}
            className={s.trail}
            pathLength={1}
            style={{ strokeDasharray: `${along(solo / mineBest)} 2` }}
          />
        )}
        <g opacity={alone ? 0 : 1}>
          {drivers.map((d, i) => (
            <g key={d.id} transform={put(driven(d, time), time >= END ? 0 : (i - 3.5) * 2.3)}>
              {d.you && <circle r="21" className={s.mine} />}
              <g transform="scale(1.25)">
                <Top d={d} />
              </g>
            </g>
          ))}
        </g>
        {ghost !== null && (
          <path className={s.ghost} transform={`${put(ghost, 4)} scale(1.25)`} d={HULL} />
        )}
        {alone && (
          <g transform={`${put(along(solo / mineBest))} scale(1.8)`}>
            <Top d={you} />
          </g>
        )}
        <path
          d={trackPath}
          className={s.grip}
          onPointerDown={grab}
          onPointerMove={pull}
          onPointerUp={drop}
          onPointerCancel={drop}
        />
      </svg>

      <div className={s.said}>
        <strong>{alone ? seconds(solo, 3) : clock(time)}</strong>
        <span>{said}</span>
        <button type="button" onClick={showLap}>
          Show my best lap
        </button>
      </div>

      <div className={s.deck}>
        <button
          type="button"
          className={s.play}
          aria-label={playing ? "Pause the replay" : "Play the race"}
          onClick={() => {
            setSolo(null);
            if (!playing && time >= END) setTime(0);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <div className={s.scrub}>
          <input
            type="range"
            min={0}
            max={END}
            step={10}
            value={time}
            aria-label="Moment of the race"
            aria-valuetext={`${clock(time)}, lap ${lap}`}
            style={{ backgroundSize: `${(time / END) * 100}% 100%` }}
            onChange={(e) => {
              const v = +e.target.value;
              seek(v > END - 40 ? END : v);
            }}
            onKeyDown={(e) => {
              // Arrows move half a second, page keys a whole lap.
              const half = { ArrowRight: 500, ArrowUp: 500, ArrowLeft: -500, ArrowDown: -500 }[
                e.key
              ];
              const whole = { PageUp: 1, PageDown: -1 }[e.key];
              if (!half && !whole) return;
              e.preventDefault();
              if (half) return seek(time + half);
              const at = Math.max(0, (home ? LAPS : lap - 1) + (whole ?? 0));
              seek(at >= LAPS ? END : lapStart(you, at));
            }}
          />
          <i aria-hidden="true">
            {[1, 2, 3, 4].map((l) => (
              <b key={l} style={{ left: `${((lapStart(you, l) / END) * 100).toFixed(3)}%` }} />
            ))}
          </i>
        </div>
        <button
          type="button"
          className={s.rate}
          aria-label={`Speed: ${speed} times`}
          onClick={() => setSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length])}
        >
          {speed}×
        </button>
      </div>

      <ol className={s.rows} aria-label="Order at this moment">
        {rows.map((r, i) => {
          const d = r.driver;
          return (
            <li
              key={d.id}
              data-you={d.you ? "" : undefined}
              style={{ top: `calc(var(--row) * ${i})` }}
            >
              <b>{i + 1}</b>
              <svg viewBox="-15 -9 30 18" aria-hidden="true">
                <Top d={d} />
              </svg>
              <span>{d.you ? `${d.name}, you` : d.name}</span>
              <em>{i ? `+${seconds(r.gap)}` : r.home ? clock(total(d)) : "Leader"}</em>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
