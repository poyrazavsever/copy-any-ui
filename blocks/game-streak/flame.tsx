"use client";

import { useEffect, useRef } from "react";
import { growth } from "./days";
import { core, draw, outer, still, tongue } from "./flame-shape";
import s from "./game-streak.module.css";
import { sparkField } from "./sparks";

const iceTop = (level: number, t: number) => {
  const y = 480 - level * 520;
  const wave = 9 * Math.sin(level * Math.PI);
  const p = [0, 60, 120, 180, 240, 300, 360, 420].map(
    (x, i) =>
      `${x - 10} ${(y + (i % 2 ? wave : -wave) + Math.sin(t * 4 + i) * wave * 0.4).toFixed(1)}`,
  );
  return `M-10 520L${p.join("L")}L410 520Z`;
};

export function Flame({
  streak,
  frozen,
  spark,
}: {
  streak: number;
  frozen: boolean;
  spark: number;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const goal = useRef({ streak, frozen, spark });
  const wake = useRef(() => {});

  useEffect(() => {
    goal.current = { streak, frozen, spark };
    wake.current();
  }, [streak, frozen, spark]);

  useEffect(() => {
    const el = stage.current;
    const canvas = el?.querySelector("canvas");
    const svg = el?.querySelector("svg");
    if (!el || !canvas || !svg) return;
    const all = (name: string) => [
      ...svg.querySelectorAll<SVGPathElement>(`[data-part="${name}"]`),
    ];
    const parts = { outer: all("outer"), tongue: all("tongue"), core: all("core") };
    const body = svg.querySelector<SVGGElement>("[data-body]");
    const ice = svg.querySelector<SVGPathElement>("[data-ice]");
    const drips = svg.querySelector<SVGGElement>("[data-drips]");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const field = sparkField(canvas);

    const first = growth(goal.current.streak);
    let size = first.size;
    let sizeV = 0;
    let grown = first.tongue;
    let grownV = 0;
    let squash = 0;
    let squashV = 0;
    let level = goal.current.frozen ? 1 : 0;
    let t = still.t;
    let heat = 0;
    let wind = 0;
    let windV = 0;
    let push = 0;
    let ember = 0;
    let seen = goal.current.spark;
    let last = 0;
    let raf = 0;
    let visible = true;

    const paint = () => {
      const alive = 1 - level;
      const bend = {
        t,
        sway: calm.matches ? still.sway : (1 + heat * 0.9) * alive ** 0.7 + 0.12,
        wind,
      };
      const d = draw(outer, bend);
      for (const p of parts.outer) p.setAttribute("d", d);
      const dt = draw(tongue, { ...bend, t: t + 0.7 }, Math.min(1.2, grown + 0.0001));
      for (const p of parts.tongue) p.setAttribute("d", dt);
      const dc = draw(core, { ...bend, t: t + 0.35, wind: wind * 0.7 });
      for (const p of parts.core) p.setAttribute("d", dc);
      const sx = size * (1 + squash * 0.5);
      const sy = size * (1 - squash);
      body?.setAttribute(
        "transform",
        `translate(200 440) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-200 -440)`,
      );
      ice?.setAttribute("d", iceTop(level, t));
      const drip = Math.max(0, (level - 0.35) / 0.65);
      drips?.setAttribute(
        "transform",
        `translate(0 424) scale(1 ${drip.toFixed(3)}) translate(0 -424)`,
      );
    };

    /** Where a point of the drawing sits on the canvas. */
    const place = (x: number, y: number): [number, number] => {
      const box = svg.getBoundingClientRect();
      const at = canvas.getBoundingClientRect();
      const k = box.width / 400;
      return [
        box.left - at.left + (200 + (x - 200) * size) * k,
        box.top - at.top + (440 + (y - 440) * size) * k,
      ];
    };

    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
      last = now;
      const want = growth(goal.current.streak);
      if (goal.current.spark !== seen) {
        const grew = want.tongue > grown + 0.5;
        if (goal.current.spark > seen) {
          squashV = 5.2;
          heat = grew ? 2.2 : 1.4;
          field.burst(...place(200, 190), grew ? 90 : 46, grew ? 620 : 470);
        }
        seen = goal.current.spark;
      }
      sizeV += ((want.size - size) * 130 - sizeV * 13) * dt;
      size += sizeV * dt;
      grownV += ((want.tongue - grown) * 90 - grownV * 9) * dt;
      grown += grownV * dt;
      squashV += (-squash * 320 - squashV * 13) * dt;
      squash += squashV * dt;
      heat *= Math.exp(-dt * 1.5);
      windV += ((push - wind) * 60 - windV * 9) * dt;
      wind += windV * dt;
      push *= Math.exp(-dt * 4);

      const before = level;
      const to = goal.current.frozen ? 1 : 0;
      const step = dt / (to ? 1.1 : 0.9);
      level += Math.max(-step, Math.min(step, to - level));
      if (level < before && Math.random() < dt * 34)
        field.drip(...place(120 + Math.random() * 160, 430 - Math.random() * 60));
      t += dt * (1 + heat * 0.7) * (1 - level);

      ember += dt * (1 - level);
      if (ember > 0.55) {
        ember = Math.random() * 0.3;
        field.ember(...place(120 + Math.random() * 180, 150));
      }
      field.frame(dt);
      paint();
      const resting =
        level === 1 &&
        !field.busy() &&
        Math.abs(squashV) < 0.01 &&
        Math.abs(sizeV) < 0.001 &&
        Math.abs(windV) < 0.05;
      raf = resting ? 0 : requestAnimationFrame(tick);
    };

    const start = () => {
      if (calm.matches) {
        cancelAnimationFrame(raf);
        raf = 0;
        ({ size, tongue: grown } = growth(goal.current.streak));
        level = goal.current.frozen ? 1 : 0;
        seen = goal.current.spark;
        paint();
        return;
      }
      if (raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    wake.current = start;

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      visible ? start() : stop();
    });
    io.observe(el);
    const ro = new ResizeObserver(field.size);
    ro.observe(canvas);
    const onHide = () => (document.hidden ? stop() : start());
    // Moving past it makes a draught.
    const onMove = (e: PointerEvent) => {
      push = Math.max(-70, Math.min(70, push + e.movementX * 1.1));
    };
    document.addEventListener("visibilitychange", onHide);
    calm.addEventListener("change", start);
    el.addEventListener("pointermove", onMove);
    start();
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onHide);
      calm.removeEventListener("change", start);
      el.removeEventListener("pointermove", onMove);
    };
  }, []);

  const g = growth(streak);
  const [dOuter, dTongue, dCore] = [
    draw(outer, still),
    draw(tongue, still, g.tongue),
    draw(core, still),
  ];
  return (
    <div className={s.flame} ref={stage} aria-hidden="true">
      <svg viewBox="0 0 400 480" aria-hidden="true">
        <defs>
          <clipPath id="streak-body">
            <path data-part="outer" d={dOuter} />
            <path data-part="tongue" d={dTongue} />
          </clipPath>
          <clipPath id="streak-ice">
            <path data-ice="" d={iceTop(0, 0)} />
          </clipPath>
        </defs>
        <g data-body="" transform={`translate(200 440) scale(${g.size}) translate(-200 -440)`}>
          <path className={s.hot} data-part="tongue" d={dTongue} />
          <path className={s.hot} data-part="outer" d={dOuter} />
          <path className={s.hotCore} data-part="core" d={dCore} />
          <g clipPath="url(#streak-ice)">
            <path className={s.cold} data-part="tongue" d={dTongue} />
            <path className={s.cold} data-part="outer" d={dOuter} />
            <g
              className={s.cold}
              data-drips=""
              transform="translate(0 424) scale(1 0) translate(0 -424)"
            >
              <path d="M118 418h32l-8 40q-8 15-16 0Z" />
              <path d="M158 428h28l-7 28q-7 13-14 0Z" />
              <path d="M226 424h40l-11 46q-9 16-18 0Z" />
            </g>
            <g clipPath="url(#streak-body)">
              <path className={s.shade} d="M282 178 L350 130 L380 460 L200 460 L300 330Z" />
              <path className={s.glint} d="M152 20 L196 30 L176 150 L92 268 L40 300 L60 210Z" />
            </g>
            <path className={s.coldCore} data-part="core" d={dCore} />
            <path className={s.coldGlint} d="M150 330q4-34 28-58" />
          </g>
        </g>
      </svg>
      <canvas />
    </div>
  );
}
