"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import s from "./locksmith.module.css";

/*
 * A pin tumbler cylinder, cut open from the side, and its face from the front at the same scale.
 * The edge of the plug (y 150) is the line where every pair of pins has to part.
 */
const EDGE = 150;
const REST = 244;
const DRIVER = 80;
const ROOF = 14;
const PINS = [
  { id: "door", length: 34 },
  { id: "key", length: 50 },
  { id: "hour", length: 42 },
];

const coil = (height: number) => {
  const turns = 9;
  const points = Array.from(
    { length: turns + 1 },
    (_, i) => `${i % 2 ? 50 : 14} ${(ROOF + (height * i) / turns).toFixed(1)}`,
  );
  return `M${points.join("L")}`;
};

function Section({ pitch, end }: { pitch: number; end: number }) {
  const slotEnd = pitch * 2 + 64;
  return (
    <>
      <rect className={s.housing} x={-3000} y={0} width={3000 + end} height={340} />
      <rect className={s.plug} x={-3000} y={EDGE} width={3000 + end} height={150} />
      <rect className={s.keyway} x={-3000} y={212} width={3000 + slotEnd} height={76} />
      {PINS.map(({ id, length }, i) => {
        const top = REST - length;
        const lift = top - EDGE;
        const spring = top - DRIVER - ROOF;
        const vars = {
          "--l": `var(--l${i})`,
          "--lift": `${-lift}px`,
          "--squeeze": (lift / spring).toFixed(4),
        } as CSSProperties;
        return (
          <g key={id} transform={`translate(${pitch * i} 0)`} style={vars}>
            <rect className={s.chamber} y={ROOF - 6} width={64} height={EDGE - ROOF + 6} />
            <path className={s.coil} d={coil(spring)} />
            <g className={s.roll}>
              <rect className={s.slot} y={EDGE} width={64} height={63} />
              <path
                className={s.keyPin}
                d={`M2 ${top}H62V${REST - 16}L42 ${REST}H22L2 ${REST - 16}Z`}
              />
            </g>
            <rect className={s.driver} x={2} y={top - DRIVER} width={60} height={DRIVER} />
            <circle className={s.pinEnd} cx={32} cy={225} r={30} />
          </g>
        );
      })}
      <path
        className={s.pick}
        style={{ "--pitch": `${pitch}px` } as CSSProperties}
        d="M-4000 276H4Q22 276 24 258L26 245H38L36 262Q33 286 6 286H-4000Z"
      />
    </>
  );
}

function Face({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <circle className={s.housing} cx={170} cy={170} r={170} />
      <g className={s.facePlug}>
        <circle className={s.plug} cx={170} cy={225} r={75} />
        <path className={s.keyhole} d="M162 177H178V211H187V229H178V273H162V240H153V222H162Z" />
      </g>
    </g>
  );
}

const PARKED = -0.2;
const AWAY = -3;

/**
 * Steps a small physical model: the pick travels to each new answer, lifts that pin to the edge,
 * and once all three are lined up it leaves and the plug turns. It only runs while something moves.
 */
export function Lock({ values }: { values: (string | undefined)[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const sim = useRef({
    pins: [0, 0, 0],
    pinSpeed: [0, 0, 0],
    turn: 0,
    turnSpeed: 0,
    pick: PARKED,
    pickSpeed: 0,
    rise: 1,
    queue: [] as number[],
    seen: [undefined, undefined, undefined] as (string | undefined)[],
  });
  const [door, key, hour] = values;

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const m = sim.current;
    const now = [door, key, hour];
    now.forEach((value, i) => {
      if (value === m.seen[i]) return;
      m.queue = m.queue.filter((q) => q !== i);
      if (value) m.queue.push(i);
    });
    m.seen = now;
    const all = now.every(Boolean);

    const paint = () => {
      const angle = (m.turn * Math.PI) / 2;
      const rise = Math.max(
        ...PINS.map(({ length }, i) => {
          const near = Math.max(0, 1 - Math.abs(m.pick - i) * 7);
          return near * m.pins[i] * (REST - length - EDGE);
        }),
      );
      const set = (name: string, value: number) =>
        element.style.setProperty(name, value.toFixed(4));
      m.pins.forEach((value, i) => {
        set(`--l${i}`, value);
      });
      set("--cos", Math.max(0.0001, Math.cos(angle)));
      set("--sin", Math.max(0, Math.sin(angle)));
      set("--turn", m.turn);
      set("--pick", m.pick);
      set("--rise", rise * m.rise);
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      m.pins = now.map((value) => (value ? 1 : 0));
      m.turn = all ? 1 : 0;
      m.pick = all ? AWAY : (m.queue.at(-1) ?? PARKED);
      m.queue = [];
      paint();
      return;
    }

    /** Moves everything on by dt seconds and says whether anything is still under way. */
    const step = (dt: number) => {
      const closed = m.turn < 0.04;
      const done = all && m.queue.length === 0;
      const next = m.queue[0];

      let pickTo = m.pick;
      if (done) pickTo = AWAY;
      else if (closed && next !== undefined) pickTo = next;
      else if (closed && !now.some(Boolean)) pickTo = PARKED;
      m.pickSpeed += (240 * (pickTo - m.pick) - 30 * m.pickSpeed) * dt;
      m.pick += m.pickSpeed * dt;
      m.rise += ((done ? 0 : 1) - m.rise) * Math.min(1, dt * 22);
      let moving = Math.abs(pickTo - m.pick) + Math.abs(m.pickSpeed);

      m.pins.forEach((value, i) => {
        const reached = i === next && Math.abs(m.pick - i) < 0.05;
        const held = now[i] && (!m.queue.includes(i) || reached);
        const up = !closed || held ? 1 : 0;
        m.pinSpeed[i] += (420 * (up - value) - 27 * m.pinSpeed[i]) * dt;
        m.pins[i] = Math.min(1.06, Math.max(0, value + m.pinSpeed[i] * dt));
        moving += Math.abs(up - m.pins[i]) + Math.abs(m.pinSpeed[i]);
        if (reached && closed && m.pins[i] > 0.985) m.queue.shift();
      });

      const turnTo = done && m.pick < -0.25 ? 1 : 0;
      m.turnSpeed += (105 * (turnTo - m.turn) - 14.5 * m.turnSpeed) * dt;
      m.turn += m.turnSpeed * dt;
      moving += Math.abs(turnTo - m.turn) + Math.abs(m.turnSpeed);
      return moving > 0.004 || m.queue.length > 0;
    };

    let last = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      const passed = Math.min(0.04, Math.max(0.001, (time - last) / 1000));
      last = time;
      let alive = true;
      for (let i = 0; i < 4; i++) alive = step(passed / 4);
      paint();
      if (alive) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [door, key, hour]);

  const count = values.filter(Boolean).length;
  return (
    <div
      ref={stage}
      className={s.lock}
      role="img"
      aria-label={
        count === 3
          ? "A lock cut open: all three pins are lined up and the plug has turned"
          : `A lock cut open: ${count} of 3 pins lined up`
      }
    >
      <svg className={s.wide} viewBox="0 0 1332 340" aria-hidden="true">
        <Section pitch={320} end={960} />
        <Face x={992} />
      </svg>
      <svg className={s.compact} viewBox="0 0 690 340" aria-hidden="true">
        <Section pitch={110} end={330} />
        <Face x={350} />
      </svg>
    </div>
  );
}
