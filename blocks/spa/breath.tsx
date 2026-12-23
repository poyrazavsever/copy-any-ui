"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./spa.module.css";

// 4-7-8: in for four seconds, hold for seven, out for eight.
const IN = 4000;
const HOLD = 7000;
const OUT = 8000;
const ALL = IN + HOLD + OUT;
const LOW = 0.6;

const cueAt = (t: number) =>
  t < IN
    ? ["breathe in", 4 - Math.floor(t / 1000)]
    : t < IN + HOLD
      ? ["hold", 7 - Math.floor((t - IN) / 1000)]
      : ["breathe out", 8 - Math.floor((t - IN - HOLD) / 1000)];

/** The clay sun on the wall and the smoke in front of it, both moved by one breath. */
export function Breath() {
  const sun = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    wake.current();
  }, [paused]);

  useEffect(() => {
    const disc = sun.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!disc || !cv || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const smoke = getComputedStyle(cv).color;

    const anim = disc.animate(
      [
        { transform: `scale(${LOW})`, easing: "cubic-bezier(0.37, 0, 0.3, 1)" },
        { transform: "scale(1)", offset: IN / ALL },
        {
          transform: "scale(1)",
          offset: (IN + HOLD) / ALL,
          easing: "cubic-bezier(0.45, 0, 0.35, 1)",
        },
        { transform: `scale(${LOW})` },
      ],
      { duration: ALL, iterations: Number.POSITIVE_INFINITY },
    );
    anim.pause();

    let w = 0;
    let h = 0;
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Smoke: a few ribbons that leave the tip together and wander apart as they climb.
    let flow = 9;
    let open = LOW;
    const N = 60;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const fade = ctx.createLinearGradient(0, h, 0, 0);
      for (const [at, a] of [
        [0, 0],
        [0.03, 0.5],
        [0.3, 0.3],
        [0.55, 0.13],
        [1, 0],
      ])
        fade.addColorStop(at, smoke.replace("rgb(", "rgba(").replace(")", `, ${a})`));
      ctx.fillStyle = fade;
      for (let k = 0; k < 4; k++) {
        const left: [number, number][] = [];
        const right: [number, number][] = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N;
          const spread = t ** 1.4 * w * 0.2 * open;
          const x =
            w / 2 +
            Math.sin(t * 4.6 - flow * 0.9 + k * 0.42) * spread +
            Math.sin(t * 9.5 - flow * 1.4 + k * 0.9) * spread * 0.34;
          // The ribbon twists: its width opens and closes as it turns.
          const half =
            1 + t * 26 * (0.35 + 0.65 * Math.abs(Math.sin(t * 5 - flow * 0.7 + k * 1.3)));
          left.push([x - half, h - t * h]);
          right.push([x + half * 0.4, h - t * h]);
        }
        ctx.beginPath();
        for (const [x, y] of [...left, ...right.reverse()]) ctx.lineTo(x, y);
        ctx.fill();
      }
    };

    let raf = 0;
    let last = 0;
    let seen = true;
    let label = "";
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const t = Number(anim.currentTime ?? 0) % ALL;
      const [cue, n] = cueAt(t);
      if (label !== `${cue}${n}` && word.current && count.current) {
        label = `${cue}${n}`;
        word.current.textContent = String(cue);
        count.current.textContent = String(n);
      }
      const goal = t < IN ? 1 : t < IN + HOLD ? 1.05 : LOW;
      open += (goal - open) * Math.min(1, dt * 0.6);
      // It climbs quickest on the out-breath and hangs during the hold.
      flow += dt * (t < IN ? 1 : t < IN + HOLD ? 0.55 : 1.35);
      draw();
      raf = requestAnimationFrame(tick);
    };

    wake.current = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (seen && !pausedRef.current && !still) {
        anim.play();
        raf = requestAnimationFrame(tick);
      } else anim.pause();
    };

    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake.current();
    });
    io.observe(cv);
    if (still) anim.currentTime = IN;

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      anim.cancel();
      wake.current = () => {};
    };
  }, []);

  return (
    <>
      <div className={s.sunBox} aria-hidden>
        <div ref={sun} className={s.sun} />
      </div>
      {/* biome-ignore lint/performance/noImgElement: transparent foreground layer of the hero */}
      <img
        className={s.bowl}
        src="/blocks/spa/bowl.webp"
        alt="An incense cone burning in a small clay bowl on a pale table"
        width={2400}
        height={820}
        fetchPriority="high"
      />
      <canvas ref={canvas} className={s.smoke} aria-hidden />
      <button
        type="button"
        className={s.cue}
        aria-label={paused ? "Resume the breathing guide" : "Pause the breathing guide"}
        onClick={() => setPaused((p) => !p)}
      >
        <span ref={word}>breathe in</span>
        <span className={s.cueCount}>
          <span ref={count}>4</span>
          {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
        </span>
      </button>
    </>
  );
}
