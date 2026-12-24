"use client";

import { type PointerEvent, useCallback, useEffect, useRef } from "react";
import s from "./dash-climate.module.css";
import { degrees, HALVES, HIGH, LOW } from "./data";

const PER_HALF = 4;
const LINES = HALVES * PER_HALF + 1;
const REACH = 52;

type Props = {
  label: string;
  value: number;
  now: number;
  off: boolean;
  onChange: (value: number) => void;
  onHeat: (heat: number) => void;
};

const rgb = (el: Element, name: string) => {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!c) return [255, 255, 255];
  c.fillStyle = getComputedStyle(el).getPropertyValue(name).trim();
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
};

/** Ninety-seven teeth, fixed at the foot. A finger parts them, drags them along and lets them ring. */
export function Comb({ label, value, now, off, onChange, onHeat }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(() => {});
  const tell = useRef({ onChange, onHeat, value });
  const half = (value - LOW) * 2;
  const state = useRef({
    at: half,
    speed: 0,
    goal: half,
    held: false,
    finger: 0,
    press: 0,
    off: off ? 1 : 0,
    wantOff: off,
    lastX: 0,
    lastT: 0,
    throwing: 0,
    width: 0,
  });

  useEffect(() => {
    tell.current = { onChange, onHeat, value };
  });

  useEffect(() => {
    const m = state.current;
    m.wantOff = off;
    // A new room or a key press moves the goal; the spring does the rest.
    if (!m.held && Math.round(m.goal) !== half) m.goal = half;
    wake.current();
  }, [half, off]);

  useEffect(() => {
    const el = canvas.current;
    const wrap = box.current;
    const g = el?.getContext("2d");
    if (!el || !wrap || !g) return;
    const m = state.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const hot = rgb(wrap, "--sec-accent");
    const pale = rgb(wrap, "--dc-ember");
    const cold = rgb(wrap, "--dc-tooth");
    const bend = new Float32Array(LINES);
    const whip = new Float32Array(LINES);
    let height = 0;
    let frame = 0;
    let last = 0;
    let visible = true;
    let gone = false;

    const draw = () => {
      if (!height) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, m.width, height);
      const gap = (m.width - 24) / (LINES - 1);
      const x0 = 12;
      const here = m.at * PER_HALF;
      const px = x0 + here * gap;
      const foot = height - 6;
      const tall = height - 34;
      g.lineCap = "round";
      for (let i = 0; i < LINES; i++) {
        const x = x0 + i * gap;
        const near = Math.exp(-(((x - px) / REACH) ** 2)) * (0.35 + 0.65 * m.press);
        const lit = Math.max(0, Math.min(1, here - i + 0.8)) * (1 - m.off);
        const full = i % (PER_HALF * 2) === 0;
        const top = foot - tall - near * 20 + (full ? 0 : 7);
        const glow = near * near;
        const mix = (k: number) => {
          const on = hot[k] + (pale[k] - hot[k]) * glow;
          const rest = cold[k] + (pale[k] - cold[k]) * near * 0.4 * (1 - m.off * 0.6);
          return Math.round(rest + (on - rest) * lit);
        };
        g.strokeStyle = `rgb(${mix(0)} ${mix(1)} ${mix(2)} / ${full || lit ? 1 : 0.75})`;
        g.lineWidth = 1 + near * 0.9;
        g.beginPath();
        const tip = Math.max(2, Math.min(m.width - 2, x + bend[i]));
        g.moveTo(x, foot);
        g.quadraticCurveTo(x, foot - tall * 0.42, tip, top + Math.abs(bend[i]) * 0.12);
        g.stroke();
      }
      if (knob.current) knob.current.style.transform = `translate3d(${px}px, 0, 0)`;
    };

    const step = (dt: number) => {
      if (m.held) {
        const raw = m.finger;
        // The finger feels a light click towards every half degree.
        const pulled = raw - Math.sin(raw * Math.PI * 2) * 0.1;
        const before = m.at;
        m.at += (pulled - m.at) * Math.min(1, dt * 34);
        m.speed = (m.at - before) / dt;
      } else {
        m.speed += ((m.goal - m.at) * 190 - m.speed * 21) * dt;
        m.at += m.speed * dt;
      }
      m.press += ((m.held ? 1 : 0) - m.press) * Math.min(1, dt * (m.held ? 16 : 6));
      m.off += ((m.wantOff ? 1 : 0) - m.off) * Math.min(1, dt * 7);
      const gap = (m.width - 24) / (LINES - 1);
      const px = 12 + m.at * PER_HALF * gap;
      const push = 20 + 16 * m.press;
      const carry = Math.max(-26, Math.min(26, m.speed * PER_HALF * gap * 0.045));
      let energy = 0;
      for (let i = 0; i < LINES; i++) {
        const u = (12 + i * gap - px) / REACH;
        const near = Math.exp(-u * u);
        const goal = u * near * push * 1.6 + carry * near;
        whip[i] += ((goal - bend[i]) * 330 - whip[i] * 13) * dt;
        bend[i] += whip[i] * dt;
        energy += Math.abs(whip[i]);
      }
      return (
        energy +
        Math.abs(m.speed) * 20 +
        Math.abs(m.goal - m.at) * 20 +
        Math.abs(m.press - (m.held ? 1 : 0)) * 40 +
        Math.abs(m.off - (m.wantOff ? 1 : 0)) * 40
      );
    };

    const say = () => {
      const v = Math.max(0, Math.min(HALVES, Math.round(m.held ? m.at : m.goal)));
      const next = LOW + v / 2;
      if (next !== tell.current.value) {
        tell.current.value = next;
        tell.current.onChange(next);
      }
      tell.current.onHeat((Math.max(0, Math.min(HALVES, m.at)) / HALVES) * (1 - m.off));
    };

    const run = (t: number) => {
      const steps = Math.max(1, Math.min(5, Math.round((t - last) / 8.3)));
      last = t;
      let energy = 0;
      for (let i = 0; i < steps; i++) energy = step(1 / 120);
      if (calm.matches) {
        if (!m.held) m.at = m.goal;
        m.off = m.wantOff ? 1 : 0;
        m.speed = 0;
        // No travel and no ringing: the teeth are simply in their new place.
        for (let i = 0; i < 180; i++) step(1 / 120);
      }
      if (m.held) say();
      else tell.current.onHeat((Math.max(0, Math.min(HALVES, m.at)) / HALVES) * (1 - m.off));
      draw();
      frame = visible && (m.held || energy > 6) ? requestAnimationFrame(run) : 0;
    };
    const start = () => {
      if (frame || !visible || gone || !height) return;
      last = performance.now();
      frame = requestAnimationFrame(run);
    };
    wake.current = () => {
      if (!m.held) say();
      start();
    };

    const size = () => {
      m.width = wrap.clientWidth;
      height = wrap.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      el.width = m.width * ratio;
      el.height = height * ratio;
      for (let i = 0; i < 240; i++) step(1 / 120);
      draw();
    };
    const ro = new ResizeObserver(size);
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(wrap);
    return () => {
      gone = true;
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const place = useCallback((e: PointerEvent) => {
    const m = state.current;
    const b = box.current?.getBoundingClientRect();
    if (!b) return;
    const x = ((e.clientX - b.left - 12) / (m.width - 24)) * HALVES;
    const to = Math.max(0, Math.min(HALVES, x));
    const dt = e.timeStamp - m.lastT;
    if (dt > 0) m.throwing = m.throwing * 0.6 + ((to - m.lastX) / dt) * 0.4;
    m.lastX = to;
    m.lastT = e.timeStamp;
    m.finger = to;
  }, []);

  const release = (e: PointerEvent) => {
    const m = state.current;
    if (!m.held) return;
    m.held = false;
    const idle = e.timeStamp - m.lastT > 70;
    const thrown = idle ? 0 : m.throwing * 1000;
    m.speed = thrown;
    m.goal = Math.max(0, Math.min(HALVES, Math.round(m.finger + thrown * 0.13)));
    wake.current();
  };

  const marks = Array.from({ length: (HIGH - LOW) / 2 + 1 }, (_, i) => LOW + i * 2);
  const share = (t: number) => `calc(12px + (100% - 24px) * ${(t - LOW) / (HIGH - LOW)})`;

  return (
    <div className={s.comb}>
      <div
        ref={box}
        className={s.teeth}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const m = state.current;
          m.held = true;
          m.lastT = e.timeStamp;
          m.throwing = 0;
          e.currentTarget.setPointerCapture(e.pointerId);
          place(e);
          m.throwing = 0;
          wake.current();
        }}
        onPointerMove={(e) => state.current.held && place(e)}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <input
          type="range"
          min={LOW}
          max={HIGH}
          step={0.5}
          value={value}
          aria-label={label}
          aria-valuetext={`${value} degrees`}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <div className={s.knob} ref={knob} data-off={off || undefined} aria-hidden="true">
          <span>
            <b>{value.toFixed(1)}</b>
          </span>
        </div>
        <canvas ref={canvas} />
      </div>
      <div className={s.marks} aria-hidden="true">
        {marks.map((t) => (
          <span key={t} style={{ left: share(t) }} data-hide={Math.abs(t - value) < 1 || undefined}>
            {t}
          </span>
        ))}
        <i style={{ left: share(now) }} title={`${degrees(now)} now`} />
      </div>
    </div>
  );
}
