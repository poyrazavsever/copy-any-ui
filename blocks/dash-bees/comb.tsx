"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { makeBees } from "./bees";
import { about, BROOD, type Fill, type Grid, HONEY, POLLEN } from "./cells";
import s from "./dash-bees.module.css";
import { makeGlass, makeTide } from "./glass";
import type { Bloom } from "./season";

/* Cells as plain paths: the first thing on screen, and the comb itself where there is no WebGL. */
function Still({ grid: g, fill: f, cell }: { grid: Grid; fill: Fill; cell: number | null }) {
  const paths = useMemo(() => {
    const out = ["", "", "", "", ""];
    const n = (v: number) => Math.round(v * 10);
    for (let i = 0; i < f.kind.length; i++) {
      const k = f.kind[i] === HONEY && f.cap[i] ? 4 : f.kind[i];
      out[k] += `M${n(g.x[i])} ${n(g.y[i] - 0.86)}l7 4v9l-7 4l-7-4v-9z`;
    }
    return out;
  }, [g, f]);
  return (
    <svg className={s.still} viewBox={`0 0 ${g.w * 10} ${g.h * 10}`} aria-hidden="true">
      <path d={paths[0]} className={s.cellEmpty} />
      <path d={paths[HONEY]} className={s.cellHoney} />
      <path d={paths[4]} className={s.cellCap} />
      <path d={paths[BROOD]} className={s.cellBrood} />
      <path d={paths[POLLEN]} className={s.cellPollen} />
      {cell !== null && (
        <path
          d={`M${g.x[cell] * 10} ${(g.y[cell] - 0.93) * 10}l8 4.6v9.4l-8 4.6l-8-4.6v-9.4z`}
          className={s.cellPicked}
        />
      )}
    </svg>
  );
}

type Props = { grid: Grid; fill: Fill; bloom: Bloom; label: string; className: string };
type Live = {
  aim: (f: Fill) => void;
  lead: (b: Bloom) => void;
  touch: (x: number, y: number) => void;
  pick: (i: number | null) => void;
  wake: () => void;
};

/** Seconds the bees keep walking after the last sign of a visitor. */
const PATIENCE = 40;

export function Comb({ grid, fill, bloom, label, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLCanvasElement>(null);
  const walkers = useRef<HTMLCanvasElement>(null);
  const live = useRef<Live | null>(null);
  const start = useRef({ fill, bloom });
  const [cell, setCell] = useState<number | null>(null);
  const held = useRef(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !glass.current || !walkers.current) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const gl = makeGlass(glass.current, grid);
    const bees = makeBees(walkers.current, grid.cols > grid.rows ? 6 : 4);
    const tide = makeTide(grid);
    const waves = new Float32Array(16);
    const ages = [9, 9, 9, 9];
    const light: [number, number] = [0, 0];
    const lit: [number, number] = [0, 0];
    let pick: [number, number] = [-9, -9];
    let next = 0;
    let raf = 0;
    let last = 0;
    let seen = performance.now();
    let visible = false;
    let empty = true;

    const show = () => gl?.draw({ light, waves, pick });
    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const moving = tide.step(dt);
      if (moving) gl?.load(tide.pack());
      let rings = false;
      for (let i = 0; i < 4; i++) {
        ages[i] += dt;
        waves[i * 4 + 2] = ages[i] * 19;
        waves[i * 4 + 3] = Math.max(0, 1 - ages[i] / 1.5) ** 1.6;
        if (ages[i] < 1.5) rings = true;
      }
      const k = 1 - Math.exp(-dt * 5);
      light[0] += (lit[0] - light[0]) * k;
      light[1] += (lit[1] - light[1]) * k;
      const swing = Math.abs(lit[0] - light[0]) + Math.abs(lit[1] - light[1]) > 0.004;
      if (moving || rings || swing) show();
      const awake = now - seen < PATIENCE * 1000;
      if (awake) bees.step(dt);
      if ((moving || rings || swing || awake) && visible && !document.hidden)
        raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const go = () => {
      if (!raf && visible && !document.hidden && !still.matches) raf = requestAnimationFrame(tick);
    };

    live.current = {
      aim(f) {
        seen = performance.now();
        const now = empty || still.matches;
        empty = false;
        tide.aim(f, now);
        if (now) {
          gl?.load(tide.pack());
          show();
        }
        go();
      },
      lead(b) {
        bees.lead(b);
      },
      touch(x, y) {
        if (still.matches) return;
        waves[next * 4] = x;
        waves[next * 4 + 1] = y;
        ages[next] = 0;
        next = (next + 1) % 4;
        go();
      },
      pick(i) {
        pick = i === null ? [-9, -9] : [grid.x[i], grid.y[i]];
        show();
      },
      wake() {
        seen = performance.now();
        go();
      },
    };
    live.current.lead(start.current.bloom);
    live.current.aim(start.current.fill);

    const size = () => {
      gl?.resize();
      show();
      bees.resize(el.clientWidth / grid.w);
      bees.paint();
      el.dataset.ready = gl ? "true" : "drawn";
    };
    const watch = new ResizeObserver(size);
    watch.observe(el);
    const see = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      go();
    });
    see.observe(el);
    const move = (e: globalThis.PointerEvent) => {
      seen = performance.now();
      const b = el.getBoundingClientRect();
      lit[0] = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width) * 2 - 1));
      lit[1] = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height) * 2 - 1));
      go();
    };
    const lost = (e: Event) => {
      e.preventDefault();
      el.dataset.ready = "drawn";
    };
    const canvas = glass.current;
    canvas.addEventListener("webglcontextlost", lost);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", go);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      see.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", go);
      live.current = null;
    };
  }, [grid]);

  useEffect(() => {
    start.current = { fill, bloom };
    live.current?.lead(bloom);
    live.current?.aim(fill);
  }, [fill, bloom]);
  useEffect(() => live.current?.pick(cell), [cell]);

  const find = (e: PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * grid.w;
    const y = ((e.clientY - b.top) / b.height) * grid.h;
    let best = 0;
    let far = 1e9;
    for (let i = 0; i < grid.x.length; i++) {
      const d = (grid.x[i] - x) ** 2 + (grid.y[i] - y) ** 2;
      if (d < far) {
        far = d;
        best = i;
      }
    }
    return { x, y, i: far < 2 ? best : null };
  };

  const keys = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -grid.cols, ArrowDown: grid.cols }[e.key];
    if (e.key === "Escape") return setCell(null);
    if (!step) return;
    e.preventDefault();
    const from = cell ?? Math.floor(grid.rows / 2) * grid.cols + (grid.cols >> 1) - step;
    const to = from + step;
    if (to < 0 || to >= grid.x.length) return;
    if (Math.abs(step) === 1 && Math.floor(to / grid.cols) !== Math.floor(from / grid.cols)) return;
    setCell(to);
    live.current?.wake();
    live.current?.touch(grid.x[to], grid.y[to]);
  };

  const told = cell === null ? null : about(fill, cell, bloom.name);
  const left = cell === null ? 0 : grid.x[cell] / grid.w;
  const top = cell === null ? 0 : grid.y[cell] / grid.h;

  return (
    <div className={`${s.frame} ${className}`}>
      <div
        ref={box}
        className={s.comb}
        style={{ aspectRatio: `${grid.w} / ${grid.h}` }}
        role="application"
        aria-label={label}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys walk from cell to cell
        tabIndex={0}
        onKeyDown={keys}
        onBlur={() => setCell(null)}
        onPointerDown={(e) => {
          const at = find(e);
          held.current = true;
          setCell(at.i === cell ? null : at.i);
          live.current?.touch(at.x, at.y);
        }}
        onPointerMove={(e) => {
          if (!held.current) return;
          const at = find(e);
          if (at.i === cell || at.i === null) return;
          setCell(at.i);
          live.current?.touch(at.x, at.y);
        }}
        onPointerUp={() => {
          held.current = false;
        }}
        onPointerCancel={() => {
          held.current = false;
        }}
        onPointerLeave={() => {
          held.current = false;
        }}
      >
        <Still grid={grid} fill={fill} cell={cell} />
        <canvas ref={glass} className={s.glass} />
        <canvas ref={walkers} className={s.bees} />
        {told && (
          <div
            className={s.note}
            data-below={top < 0.25}
            style={
              {
                left: `${left * 100}%`,
                top: `${top * 100}%`,
                "--shift": `${-left * 100}%`,
              } as React.CSSProperties
            }
          >
            <b>{told.name}</b>
            <span>{told.text}</span>
          </div>
        )}
      </div>
      <p className={s.hidden} aria-live="polite">
        {told ? `${told.name}. ${told.text}` : ""}
      </p>
    </div>
  );
}
