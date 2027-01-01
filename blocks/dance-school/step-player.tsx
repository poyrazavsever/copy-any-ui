"use client";

import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Cloth, lay } from "./cloth";
import s from "./dance-school.module.css";
import { STYLES, type Step } from "./data";
import { folds, sampleLoop } from "./ribbon";
import { Sole } from "./sole";

const PER = 22;
const SLOTS = 14;
const NIB: [number, number] = [9, 17];
const fix = (n: number) => Math.round(n * 10) / 10;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Every place a foot stands in the pattern, with the counts that use it. */
function places(steps: Step[]) {
  const found = new Map<string, { left: boolean; at: Step["left"]; counts: string[] }>();
  steps.forEach((step, i) => {
    for (const side of ["left", "right"] as const) {
      const at = step[side];
      const key = `${side} ${at[0]} ${at[1]}`;
      const before = steps[(i - 1 + steps.length) % steps.length][side];
      const moved = before[0] !== at[0] || before[1] !== at[1];
      const place = found.get(key) ?? { left: side === "left", at, counts: [] };
      if (moved) place.counts.push(step.count);
      found.set(key, place);
    }
  });
  return [...found.entries()];
}

function pose(steps: Step[], at: number) {
  const i = Math.floor(at) % steps.length;
  const from = steps[i];
  const to = steps[(i + 1) % steps.length];
  const t = ease(at - Math.floor(at));
  const foot = (side: "left" | "right") => {
    const a = from[side];
    const b = to[side];
    const moves = a[0] !== b[0] || a[1] !== b[1];
    const mix = (k: 0 | 1 | 2) => a[k] + (b[k] - a[k]) * t;
    const lift = moves ? 1 + 0.1 * Math.sin(Math.PI * t) : 1;
    return `translate(${fix(mix(0))} ${fix(mix(1))}) rotate(${fix(mix(2))}) scale(${fix(lift * 100) / 100})`;
  };
  return { left: foot("left"), right: foot("right") };
}

const trail = (steps: Step[], at: number) => {
  const loop = sampleLoop(steps.map((x) => x.trace));
  const head = at * PER;
  return folds(loop, head - loop.length * 0.86, head, NIB);
};

export function StepPlayer() {
  const [id, setId] = useState("waltz");
  const style = STYLES.find((x) => x.id === id) ?? STYLES[0];
  const { steps } = style;
  const [now, setNow] = useState(steps.length - 1);
  const [playing, setPlaying] = useState(false);
  const [tempo, setTempo] = useState(style.tempo);
  const pace = useRef(tempo);
  const at = useRef(steps.length - 1);
  const svg = useRef<SVGSVGElement>(null);
  const marks = useMemo(() => places(steps), [steps]);

  const draw = useCallback(() => {
    const el = svg.current;
    if (!el) return;
    const p = pose(steps, at.current);
    el.querySelector("[data-foot=left]")?.setAttribute("transform", p.left);
    el.querySelector("[data-foot=right]")?.setAttribute("transform", p.right);
    lay(el, trail(steps, at.current));
  }, [steps]);

  useEffect(draw, [draw]);

  useEffect(() => {
    const el = svg.current;
    if (!playing || !el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = 0;
    const n = steps.length;
    // The feet move in the first part of a count and stand for the rest of it.
    let clock = at.current;
    const tick = (time: number) => {
      const gone = last ? Math.min(time - last, 80) : 0;
      last = time;
      const next = steps[(Math.floor(clock) + 1) % n];
      clock += ((gone / 60000) * pace.current) / next.beats;
      const whole = Math.floor(clock);
      const part = Math.min(1, (clock - whole) / 0.7);
      at.current = still ? whole : whole + Math.min(part, 0.9999);
      draw();
      setNow((part > 0.5 && !still ? whole + 1 : whole) % n);
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    watch.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      at.current = Math.round(at.current);
      draw();
      setNow(((at.current % n) + n) % n);
    };
  }, [playing, steps, draw]);

  const pick = (next: (typeof STYLES)[number]) => {
    at.current = next.steps.length - 1;
    setId(next.id);
    setNow(next.steps.length - 1);
    setTempo(next.tempo);
    pace.current = next.tempo;
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  };

  const jump = (i: number) => {
    setPlaying(false);
    // Let the running loop clean up before the foot is put down.
    requestAnimationFrame(() => {
      at.current = i;
      setNow(i);
      draw();
    });
  };

  const [first] = useState(() => ({
    ...pose(steps, steps.length - 1),
    ribbon: trail(steps, steps.length - 1),
  }));
  const step = steps[now] ?? steps[0];

  return (
    <div className={s.player}>
      <fieldset className={s.styles}>
        <legend className={s.hide}>Pick a style</legend>
        {STYLES.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => pick(x)}>
            {x.name}
          </button>
        ))}
      </fieldset>

      <div className={s.floor}>
        <svg
          ref={svg}
          viewBox="60 84 480 352"
          role="img"
          aria-label={`${style.name}, ${style.step}. Floor diagram seen from above, left and right foot.`}
        >
          <g className={s.places}>
            {marks.map(([key, m]) => (
              <g key={`${id} ${key}`} transform={`translate(${m.at[0]} ${m.at[1]})`}>
                <g transform={`rotate(${m.at[2]})`}>
                  <Sole left={m.left} />
                </g>
              </g>
            ))}
          </g>
          <Cloth folds={first.ribbon} slots={SLOTS} />
          <g className={s.feet}>
            <g data-foot="left" data-on={step.left[3] ?? "flat"} transform={first.left}>
              <Sole left />
            </g>
            <g data-foot="right" data-on={step.right[3] ?? "flat"} transform={first.right}>
              <Sole />
            </g>
          </g>
        </svg>
      </div>

      <div className={s.notes}>
        <h3>{style.step}</h3>
        <p>{style.about}</p>
        <p className={s.say}>
          <b>{step.count}</b>
          <span>{step.say}</span>
        </p>
        <fieldset className={s.counts}>
          <legend className={s.hide}>Jump to a count</legend>
          {steps.map((x, i) => (
            <button
              key={`${id} ${x.trace}`}
              type="button"
              aria-pressed={i === now}
              aria-label={`Count ${i + 1}: ${x.say}`}
              onClick={() => jump(i)}
            >
              {x.count}
            </button>
          ))}
        </fieldset>
        <div className={s.controls}>
          <button type="button" className={s.button} onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? "Hold it there" : "Play the steps"}
          </button>
          <label className={s.tempo}>
            <span>
              Tempo <b>{tempo}</b> beats a minute
            </span>
            <input
              type="range"
              min={40}
              max={200}
              step={2}
              value={tempo}
              onChange={(e) => {
                pace.current = Number(e.target.value);
                setTempo(pace.current);
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
