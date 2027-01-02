"use client";

import { Pause, Play } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { curve, LIFTS, type Lift, MIDDLE, metres, RUNS, type Run, SUMMIT, VILLAGE } from "./data";
import { Scenery } from "./scenery";
import s from "./ski-resort.module.css";

const GRADE = { blue: "Easy", red: "Medium", black: "Steep" };
const first = RUNS[1] as Run;

/** One cable pair with its cabins: up on the one side, down on the other. */
function LiftLine({ lift }: { lift: Lift }) {
  const [x1, y1] = lift.from;
  const [x2, y2] = lift.to;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const long = Math.hypot(dx, dy);
  const gap = lift.kind === "Carpet" ? 0 : lift.kind === "Gondola" ? 10 : 6;
  const side = [(-dy / long) * gap, (dx / long) * gap] as const;
  const round = (value: number) => Math.round(value * 10) / 10;
  const each = lift.kind === "Gondola" ? 3 : lift.kind === "Chairlift" ? 4 : 2;
  const seconds = Math.round(long / 11);

  const way = (dir: 1 | -1) => {
    /* The two directions start out of step, so cabins do not all meet in one place. */
    const cars = Array.from({ length: each }, (_, i) => (i + (dir === 1 ? 0.3 : 0.45)) / each);
    const ox = round((dir === 1 ? x1 : x2) + side[0] * dir);
    const oy = round((dir === 1 ? y1 : y2) + side[1] * dir);
    return (
      <g key={dir} transform={`translate(${ox} ${oy})`}>
        <path className={s.cable} d={`M0 0L${round(dx * dir)} ${round(dy * dir)}`} />
        {cars.map((at) => (
          <g
            key={at}
            className={s.car}
            style={
              {
                "--dx": `${round(dx * dir)}px`,
                "--dy": `${round(dy * dir)}px`,
                "--at": round(at * 100) / 100,
                "--ride": `${seconds}s`,
              } as CSSProperties
            }
          >
            {lift.kind === "Gondola" ? (
              <path
                className={s.cabin}
                d="M-.8 0h1.6v4H6a2 2 0 0 1 2 2v8a3 3 0 0 1-3 3H-5a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2h5.2z"
              />
            ) : lift.kind === "Chairlift" ? (
              <path className={s.chair} d="M0 0v7M-5 7v5H5" />
            ) : (
              <circle className={s.cabin} cy="-4" r="4" />
            )}
          </g>
        ))}
      </g>
    );
  };

  return (
    <g className={lift.open ? undefined : s.liftShut}>
      {way(1)}
      {lift.kind !== "Carpet" && way(-1)}
      {[lift.from, lift.to].map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          className={s.station}
          x={x - 9}
          y={y - 7}
          width="18"
          height="14"
          rx="2"
        />
      ))}
    </g>
  );
}

function Disc({ run }: { run: Run }) {
  return (
    <span className={s.disc} data-grade={run.grade}>
      {run.id}
    </span>
  );
}

export function Mountain() {
  const [picked, setPicked] = useState(first.id);
  const [moving, setMoving] = useState(true);
  const [seen, setSeen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const tip = useRef<SVGGElement>(null);
  const run = RUNS.find((item) => item.id === picked) ?? first;

  /* The lifts only turn while somebody can see them. */
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(Boolean(entry?.isIntersecting)), {
      threshold: 0.15,
    });
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  /* The picked run draws itself from the top down. A new pick simply takes over. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: picked restarts the drawing
  useEffect(() => {
    const path = line.current;
    const dot = tip.current;
    if (!path || !dot || !seen) return;
    const long = path.getTotalLength();
    const place = (part: number) => {
      const at = path.getPointAtLength(long * part);
      path.style.strokeDashoffset = String(1 - part);
      dot.setAttribute("transform", `translate(${at.x} ${at.y})`);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      place(1);
      return;
    }
    const time = Math.min(2600, 700 + long * 3.4);
    let frame = 0;
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const t = Math.min(1, (now - start) / time);
      place(t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    place(0);
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      place(1);
    };
  }, [picked, seen]);

  const end = run.points[run.points.length - 1] ?? [0, 0];

  return (
    <div className={s.mapGrid}>
      <div className={s.mapHead}>
        <h2 id="mountain-title">Pick a way down</h2>
      </div>

      <fieldset className={s.runs} aria-label="Runs">
        {RUNS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={s.run}
            aria-pressed={item.id === picked}
            onClick={() => setPicked(item.id)}
          >
            <Disc run={item} />
            <span className={s.runName}>{item.name}</span>
            <span className={s.runKm}>
              {item.open ? `${item.km} km` : "Closed"}
              <span className={s.srOnly}>, {GRADE[item.grade]}</span>
            </span>
          </button>
        ))}
      </fieldset>

      <div className={s.stage} ref={stage} data-moving={moving && seen}>
        <svg className={s.map} viewBox="0 0 1200 760" role="img" aria-labelledby="map-name">
          <title id="map-name">
            Drawing of the mountain with its six lifts and eleven runs, from the village to the
            summit
          </title>
          <Scenery />
          {RUNS.map((item) => (
            <path
              key={item.id}
              className={s.track}
              data-grade={item.grade}
              data-shut={!item.open}
              d={curve(item.points)}
            />
          ))}
          <path className={s.casing} d={curve(run.points)} />
          <path
            ref={line}
            className={s.drawn}
            data-grade={run.grade}
            pathLength={1}
            d={curve(run.points)}
          />
          {LIFTS.map((lift) => (
            <LiftLine key={lift.id} lift={lift} />
          ))}
          {RUNS.map((item) => {
            const [x, y] = item.points[item.badge] ?? [0, 0];
            return (
              <g
                key={item.id}
                className={s.badge}
                data-grade={item.grade}
                data-on={item.id === picked}
                transform={`translate(${x} ${y})`}
              >
                <g>
                  <circle r="12" />
                  <text y="5">{item.id}</text>
                </g>
              </g>
            );
          })}
          <g ref={tip} className={s.tip} transform={`translate(${end[0]} ${end[1]})`}>
            <circle r="9" />
          </g>
          <g className={s.places}>
            <text x="664" y="62" className={s.onSky}>
              Summit {metres(SUMMIT)}
            </text>
            <text x="494" y="358">
              Middle <tspan className={s.wideOnly}>{metres(MIDDLE)}</tspan>
            </text>
            <text x="620" y="722" textAnchor="middle">
              Village {metres(VILLAGE)}
            </text>
          </g>
          {RUNS.map((item) => (
            // biome-ignore lint/a11y/noStaticElementInteractions: a pointer shortcut; the list of runs is the control
            <path
              key={item.id}
              className={s.grab}
              d={curve(item.points)}
              onClick={() => setPicked(item.id)}
            />
          ))}
        </svg>
        <button type="button" className={s.stop} onClick={() => setMoving(!moving)}>
          {moving ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {moving ? "Stop the lifts" : "Start the lifts"}
        </button>
      </div>

      <div className={s.readout} aria-live="polite">
        <h3>{run.name}</h3>
        <p className={s.state} data-open={run.open}>
          {GRADE[run.grade]}, {run.open ? "open" : "closed today"}
        </p>
        <dl>
          <div>
            <dt>Long</dt>
            <dd>{run.km} km</dd>
          </div>
          <div>
            <dt>Down</dt>
            <dd>{metres(run.top - run.bottom)}</dd>
          </div>
        </dl>
        <p className={s.note}>{run.note}</p>
      </div>
    </div>
  );
}
