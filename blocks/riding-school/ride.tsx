"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { gaitAt, LEGS, poseAt } from "./gait";
import { HorseShapes, poseWriter } from "./horse";
import { HORSES } from "./horses";
import s from "./riding-school.module.css";

const PACES = [
  { name: "Halt", beats: "Standing square", line: "Four hooves down, and a breath out." },
  { name: "Walk", beats: "Four beats", line: "Every hoof lands on its own." },
  { name: "Trot", beats: "Two beats", line: "Legs move in diagonal pairs." },
  { name: "Canter", beats: "Three beats", line: "One, two together, one. Then air." },
];
/** The order in which the hooves land, for each pace. */
const ORDER: Record<string, number[]> = {
  farHind: [0, 1, 1, 1],
  farFore: [0, 2, 2, 2],
  nearHind: [0, 3, 2, 2],
  nearFore: [0, 4, 1, 3],
};
const HOOF = {
  farHind: { x: 26, y: 24 },
  farFore: { x: 104, y: 24 },
  nearHind: { x: 26, y: 66 },
  nearFore: { x: 104, y: 66 },
};
/** A moment that shows each pace well when nothing may move. */
const STILL = [0, 0.14, 0.24, 0.62];
const FIRST = poseAt(1, STILL[1]);
const CONKER = HORSES.find((h) => h.name === "Conker");
/** Left alone for this long, he comes back to a halt and the page rests. */
const PATIENCE = 30_000;

export function Ride() {
  const [pace, setPace] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const beats = useRef<SVGSVGElement>(null);
  const goal = useRef(1);
  const since = useRef(0);
  const wake = useRef<() => void>(() => {});

  const choose = useCallback((next: number) => {
    goal.current = next;
    since.current = performance.now();
    setPace(next);
    wake.current();
  }, []);

  useEffect(() => {
    const box = stage.current;
    const horse = svg.current;
    const plan = beats.current;
    if (!box || !horse || !plan) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const write = poseWriter(horse);
    const layers = [...box.querySelectorAll<HTMLElement>("[data-far]")].map((el) => ({
      el,
      far: Number(el.dataset.far),
      tile: Number(el.dataset.tile),
    }));
    const hooves = LEGS.map((leg) => plan.querySelector(`[data-hoof="${leg}"]`));
    let now = 1;
    let stride = STILL[1];
    let way = 0;
    let clock = 0;
    let last = 0;
    let frame = 0;
    let seen = true;
    let scale = horse.clientHeight / 480;
    since.current = performance.now();

    const draw = () => {
      const pose = poseAt(now, stride, clock);
      write(pose);
      LEGS.forEach((leg, i) => {
        hooves[i]?.toggleAttribute("data-down", pose.legs[leg].down);
      });
    };
    const tick = (time: number) => {
      frame = 0;
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      if (goal.current > 0 && time - since.current > PATIENCE) {
        goal.current = 0;
        setPace(0);
      }
      // A horse changes gait one after the other, and arrives softly.
      const left = goal.current - now;
      now += Math.max(-1.15, Math.min(1.15, left * 3.2)) * dt;
      if (Math.abs(goal.current - now) < 0.004) now = goal.current;
      const gait = gaitAt(now);
      stride += (dt / gait.time) * Math.min(1, now * 1.5);
      clock += dt;
      way += gait.speed * dt * scale;
      draw();
      for (const { el, far, tile } of layers) {
        el.style.transform = `translate3d(${-((way * far) % tile)}px,0,0)`;
      }
      if (now > 0 || goal.current > 0) frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (calm.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        now = goal.current;
        stride = STILL[now];
        clock = 0;
        draw();
        return;
      }
      if (frame || !seen || document.hidden || (now === 0 && goal.current === 0)) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const onHide = () => (document.hidden ? stop() : start());
    const look = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) start();
      else stop();
    });
    const size = new ResizeObserver(() => {
      scale = horse.clientHeight / 480;
    });
    wake.current = start;
    look.observe(box);
    size.observe(horse);
    document.addEventListener("visibilitychange", onHide);
    calm.addEventListener("change", start);
    return () => {
      stop();
      look.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", onHide);
      calm.removeEventListener("change", start);
      wake.current = () => {};
    };
  }, []);

  const info = PACES[pace];
  return (
    <div className={s.ride}>
      <div className={s.stage} ref={stage} aria-hidden="true">
        <div className={s.hills} data-far="0.03" data-tile="1600">
          <svg width="100%" height="100%">
            <title>Hills</title>
            <defs>
              <pattern id="rs-hills" width="1600" height="220" patternUnits="userSpaceOnUse">
                <path
                  className={s.hillBack}
                  d="M0 120C180 60 320 40 520 84C720 128 820 60 1020 44C1240 28 1420 130 1600 120V220H0Z"
                />
                <path
                  className={s.hillFront}
                  d="M0 170C220 200 420 120 680 138C900 152 1060 196 1260 170C1400 152 1480 156 1600 170V220H0Z"
                />
              </pattern>
            </defs>
            <rect width="100%" height="220" fill="url(#rs-hills)" />
          </svg>
        </div>
        <div className={s.fence} data-far="0.42" data-tile="168" />
        <div className={s.turf} />
        <div className={s.tufts} data-far="1" data-tile="720">
          <svg width="100%" height="100%">
            <title>Grass</title>
            <defs>
              <pattern id="rs-tufts" width="720" height="40" patternUnits="userSpaceOnUse">
                <path
                  className={s.tuft}
                  d="M60 30L54 16L64 26L68 10L72 26L82 17L76 30ZM322 22L318 12L326 19L329 8L333 19L340 13L336 22ZM540 36L534 22L544 32L548 16L552 32L562 23L556 36Z"
                />
                <g className={s.daisy}>
                  <circle cx="196" cy="26" r="4" />
                  <circle cx="214" cy="32" r="3" />
                  <circle cx="648" cy="18" r="3.4" />
                </g>
              </pattern>
            </defs>
            <rect width="100%" height="40" fill="url(#rs-tufts)" />
          </svg>
        </div>
        <svg
          ref={svg}
          className={s.runner}
          viewBox="60 30 520 480"
          style={CONKER?.coat as CSSProperties}
        >
          <title>Conker, a chestnut horse</title>
          <ellipse data-part="shadow" className={s.shadow} cx="306" cy="501" rx="190" ry="9" />
          <HorseShapes pose={FIRST} tack />
        </svg>
      </div>

      <div className={s.control}>
        <div className={s.pacer}>
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={pace}
            onChange={(e) => choose(Number(e.target.value))}
            aria-label="Pace of the horse"
            aria-valuetext={`${info.name}. ${info.beats}. ${info.line}`}
            style={{ "--at": pace / 3 } as CSSProperties}
          />
          <div className={s.paces}>
            {PACES.map((p, i) => (
              <button
                key={p.name}
                type="button"
                tabIndex={-1}
                aria-pressed={pace === i}
                onClick={() => choose(i)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
        <div className={s.beat}>
          <svg ref={beats} viewBox="0 0 130 90" aria-hidden="true">
            {LEGS.map((leg) => (
              <g key={leg} data-hoof={leg} data-down={FIRST.legs[leg].down ? "" : undefined}>
                <path
                  transform={`translate(${HOOF[leg].x} ${HOOF[leg].y})`}
                  d="M-17 -13C-4 -20 20 -17 20 0C20 17 -4 20 -17 13L-13 7C-10 3 -10 -3 -13 -7Z"
                />
                <text x={HOOF[leg].x + 3} y={HOOF[leg].y + 6}>
                  {ORDER[leg][pace] || ""}
                </text>
              </g>
            ))}
          </svg>
          <p>
            <b>{info.beats}</b>
            {info.line}
          </p>
        </div>
      </div>
    </div>
  );
}
