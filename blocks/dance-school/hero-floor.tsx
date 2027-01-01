"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Cloth, lay } from "./cloth";
import s from "./dance-school.module.css";
import { along, evenLoop, folds } from "./ribbon";
import { Sole } from "./sole";

const COUNT = 480;
/** How much of the loop the ribbon covers; the rest shows the steps still to come. */
const TAIL = 0.8;
/** Most folds a ribbon can have at once; spare paths stay empty. */
const SLOTS = 20;

const FLOORS = {
  wide: {
    box: "0 0 1440 860",
    points: [
      [70, 765],
      [380, 690],
      [700, 745],
      [1000, 690],
      [1180, 480],
      [1120, 250],
      [960, 215],
      [935, 395],
      [1130, 470],
      [1330, 300],
      [1385, 520],
      [1240, 740],
      [900, 800],
      [480, 790],
    ],
    nib: [26, 46] as [number, number],
    steps: 44,
    gap: 30,
    size: 0.82,
    start: 0.52,
  },
  tall: {
    box: "0 0 390 400",
    points: [
      [36, 300],
      [130, 245],
      [235, 300],
      [300, 190],
      [235, 70],
      [135, 90],
      [165, 190],
      [300, 170],
      [355, 250],
      [300, 350],
      [160, 365],
    ],
    nib: [13, 24] as [number, number],
    steps: 28,
    gap: 15,
    size: 0.42,
    start: 0.46,
  },
};

type Floor = (typeof FLOORS)["wide"];

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const fix = (n: number) => Math.round(n * 10) / 10;

/** Everything that is drawn when the dancer is `u` steps into the loop. */
function pose(floor: Floor, loop: ReturnType<typeof evenLoop>, u: number) {
  const each = COUNT / floor.steps;
  const k = Math.floor(u);
  const t = ease(u - k);
  const foot = (at: number, side: number, lift: number) => {
    const p = along(loop, at * each);
    const x = p.x - Math.sin(p.a) * floor.gap * side;
    const y = p.y + Math.cos(p.a) * floor.gap * side;
    const turn = (p.a * 180) / Math.PI + 90 + side * 7;
    return `translate(${fix(x)} ${fix(y)}) rotate(${fix(turn)}) scale(${fix(floor.size * (1 + lift) * 100) / 100})`;
  };
  const swing = foot(k - 2 + 2 * t, k % 2 ? 1 : -1, Math.sin(Math.PI * t) * 0.12);
  const stand = foot(k - 1, k % 2 ? -1 : 1, 0);
  const head = (k - 1.9 + t) * each;
  return {
    left: k % 2 ? stand : swing,
    right: k % 2 ? swing : stand,
    ribbon: folds(loop, head - COUNT * TAIL, head, floor.nib),
  };
}

function Stage({ floor, walking, onRest }: { floor: Floor; walking: boolean; onRest: () => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const loop = useRef(evenLoop(floor.points as [number, number][], COUNT)).current;
  const at = useRef(Math.round(floor.start * floor.steps) + floor.steps);
  const [first] = useState(() => pose(floor, loop, at.current));
  const each = COUNT / floor.steps;

  useEffect(() => {
    const el = svg.current;
    if (!walking || !el || el.getBoundingClientRect().width === 0) return;
    const left = el.querySelector("[data-foot=left]");
    const right = el.querySelector("[data-foot=right]");
    let frame = 0;
    let last = 0;
    let seen = true;
    const end = Math.round(at.current) + floor.steps;
    const tick = (now: number) => {
      const gone = last ? Math.min(now - last, 60) : 0;
      last = now;
      at.current = Math.min(end, at.current + gone / 520);
      const p = pose(floor, loop, at.current);
      left?.setAttribute("transform", p.left);
      right?.setAttribute("transform", p.right);
      lay(el, p.ribbon);
      if (at.current >= end) onRest();
      else if (seen) frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      seen = entry.isIntersecting;
      last = 0;
      if (seen) frame = requestAnimationFrame(tick);
    });
    watch.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [walking, floor, loop, onRest]);

  return (
    <svg ref={svg} viewBox={floor.box} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className={s.marks}>
        {Array.from({ length: floor.steps }, (_, i) => {
          const p = along(loop, i * each);
          const side = i % 2 ? 1 : -1;
          const x = fix(p.x - Math.sin(p.a) * floor.gap * side);
          const y = fix(p.y + Math.cos(p.a) * floor.gap * side);
          return (
            <g
              key={`${x} ${y}`}
              transform={`translate(${x} ${y}) rotate(${fix((p.a * 180) / Math.PI + 90 + side * 7)}) scale(${floor.size})`}
            >
              <Sole left={side < 0} />
            </g>
          );
        })}
      </g>
      <Cloth folds={first.ribbon} slots={SLOTS} />
      <g className={s.feet}>
        <g data-foot="left" transform={first.left}>
          <Sole left />
        </g>
        <g data-foot="right" transform={first.right}>
          <Sole />
        </g>
      </g>
    </svg>
  );
}

export function HeroFloor() {
  const [walking, setWalking] = useState(false);
  const rest = useRef(() => setWalking(false)).current;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wait = setTimeout(() => setWalking(true), 900);
    return () => clearTimeout(wait);
  }, []);

  return (
    <>
      <div className={`${s.stage} ${s.wide}`}>
        <Stage floor={FLOORS.wide} walking={walking} onRest={rest} />
      </div>
      <div className={`${s.stage} ${s.tall}`}>
        <Stage floor={FLOORS.tall as unknown as Floor} walking={walking} onRest={rest} />
      </div>
      <button type="button" className={s.walk} onClick={() => setWalking((w) => !w)}>
        {walking ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        {walking ? "Stop the feet" : "Walk it again"}
      </button>
    </>
  );
}
