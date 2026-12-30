"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  box,
  camera,
  covered,
  openings,
  path,
  roller,
  type Side,
  type Size,
  strokes,
  VIEW,
} from "./iso";
import type { Room } from "./quote";
import s from "./quote-painter.module.css";

/** One run of the roller. A fresh one is painted on, the others stand as they were left. */
export type Coat = { id: number; hex: string; fresh: boolean };

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;
const SIDES: Side[] = ["left", "right"];
const PER_STROKE = 270;
const m = (n: number) => `${n.toFixed(1)} m`;

/** Follows the sliders with a short, soft lag, so the walls glide instead of jumping. */
function useSize({ length, width, height }: Size) {
  const [size, setSize] = useState<Size>({ length, width, height });
  const now = useRef(size);
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    const step = (t: number) => {
      const k = calm ? 1 : 1 - Math.exp(-Math.max(0, t - last) / 75);
      last = t;
      const c = now.current;
      const next = {
        length: c.length + (length - c.length) * k,
        width: c.width + (width - c.width) * k,
        height: c.height + (height - c.height) * k,
      };
      const gap =
        Math.abs(length - next.length) +
        Math.abs(width - next.width) +
        Math.abs(height - next.height);
      now.current = gap < 0.004 ? { length, width, height } : next;
      setSize(now.current);
      if (gap >= 0.004) raf = requestAnimationFrame(step);
    };
    const c = now.current;
    if (c.length !== length || c.width !== width || c.height !== height)
      raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [length, width, height]);
  return size;
}

export function RoomView({
  room,
  coats,
  onDry,
}: {
  room: Room;
  coats: Coat[];
  onDry: (id: number) => void;
}) {
  const size = useSize(room);
  const cam = camera(size);
  const svg = useRef<SVGSVGElement>(null);
  const done = useRef(new Map<number, number>());
  const latest = useRef(size);
  const top = coats.at(-1);
  const topId = top?.id ?? 0;
  const fresh = top?.fresh ?? false;

  /** Writes the wet shapes straight into the drawing; React only knows the finished walls. */
  const draw = useCallback(() => {
    const el = svg.current;
    if (!el) return;
    const now = latest.current;
    const view = camera(now);
    for (const p of el.querySelectorAll<SVGPathElement>("[data-coat]"))
      p.setAttribute(
        "d",
        covered(view, now, p.dataset.side as Side, done.current.get(Number(p.dataset.coat)) ?? 1),
      );
    const tool = roller(view, now, done.current.get(topId) ?? 1);
    for (const p of el.querySelectorAll<SVGElement>("[data-part]"))
      p.setAttribute(
        p.tagName === "path" ? "d" : "points",
        tool[p.dataset.part as keyof typeof tool],
      );
  }, [topId]);

  useBeforePaint(() => {
    latest.current = size;
    if (fresh && !done.current.has(topId)) done.current.set(topId, 0);
    draw();
  }, [size, draw, fresh, topId]);

  useEffect(() => {
    if (!fresh) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      done.current.set(topId, 1);
      draw();
      onDry(topId);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const step = (t: number) => {
      const speed = 1 / (strokes(latest.current).count * PER_STROKE);
      const next = Math.min(
        1,
        (done.current.get(topId) ?? 0) + Math.min(50, Math.max(0, t - last)) * speed,
      );
      last = t;
      done.current.set(topId, next);
      draw();
      if (next < 1) raf = requestAnimationFrame(step);
      else onDry(topId);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [topId, fresh, draw, onDry]);

  const { length: l, width: w, height: h } = size;
  const holes = openings(size, room.doors, room.windows);
  const tool = roller(cam, size, 1);
  const T = 0.14;
  const floor = path([cam.at(0, 0, 0), cam.at(l, 0, 0), cam.at(l, w, 0), cam.at(0, w, 0)]);
  const rim = path([
    cam.at(-T, -T, h),
    cam.at(l, -T, h),
    cam.at(l, 0, h),
    cam.at(0, 0, h),
    cam.at(0, w, h),
    cam.at(-T, w, h),
  ]);
  const lid = [cam.at(l, 0, h), cam.at(l, w, h), cam.at(0, w, h)];
  const [lx, ly] = cam.at(l / 2, w, -T);
  const [wx, wy] = cam.at(l, w / 2, -T);
  const [hx, hy] = cam.at(-T, w, h / 2);
  const [cx, cy] = cam.at(l, w, h);
  const [cornerX, cornerY] = cam.at(l, w, 0);

  const pane = (side: Side, u: number) => {
    const z0 = 0.9;
    const z1 = holes.windowTop;
    const f = 0.07;
    return (
      <g key={`${side}${u.toFixed(3)}`}>
        <path className={s.frame} d={box(cam, side, u, u + 1.2, z0, z1)} />
        <path className={s.glass} d={box(cam, side, u + f, u + 0.6 - f / 2, z0 + f, z1 - f)} />
        <path
          className={s.glass}
          d={box(cam, side, u + 0.6 + f / 2, u + 1.2 - f, z0 + f, z1 - f)}
        />
        <path className={s.frame} d={box(cam, side, u - 0.06, u + 1.26, z0 - 0.07, z0, 0.05)} />
      </g>
    );
  };

  return (
    <svg
      ref={svg}
      className={s.drawing}
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      role="img"
      aria-label={`${room.name}, ${m(room.length)} by ${m(room.width)}, ${m(room.height)} high, drawn as an open model in its paint colour`}
    >
      <clipPath id="quote-painter-floor">
        <path d={floor} />
      </clipPath>
      <path
        className={s.slab}
        d={path([
          cam.at(0, w, 0),
          cam.at(l, w, 0),
          cam.at(l, 0, 0),
          cam.at(l, 0, -T),
          cam.at(l, w, -T),
          cam.at(0, w, -T),
        ])}
      />
      <path
        className={s.slabSide}
        d={path([cam.at(l, 0, 0), cam.at(l, w, 0), cam.at(l, w, -T), cam.at(l, 0, -T)])}
      />
      {/* The sawn ends and tops of the two walls we keep. */}
      <path
        className={s.slab}
        d={path([cam.at(-T, w, -T), cam.at(0, w, -T), cam.at(0, w, h), cam.at(-T, w, h)])}
      />
      <path
        className={s.slabSide}
        d={path([cam.at(l, -T, -T), cam.at(l, 0, -T), cam.at(l, 0, h), cam.at(l, -T, h)])}
      />
      <path className={s.floor} d={floor} />
      <g className={s.sun} clipPath="url(#quote-painter-floor)">
        {holes.left.map((u) => (
          <path
            key={u.toFixed(3)}
            d={path(
              (
                [
                  [u, 0.9],
                  [u + 1.2, 0.9],
                  [u + 1.2, holes.windowTop],
                  [u, holes.windowTop],
                ] as const
              ).map(([y, z]) => cam.at(z * 1.05, y - z * 0.18, 0)),
            )}
          />
        ))}
      </g>
      {SIDES.map((side) => (
        <path
          key={side}
          className={s.plaster}
          d={box(cam, side, 0, side === "right" ? l : w, 0, h)}
        />
      ))}
      {room.walls &&
        coats.map((c) =>
          SIDES.map((side) => (
            <path
              key={`${c.id}${side}`}
              className={s.coat}
              data-coat={c.id}
              data-side={side}
              data-wet={c.fresh || undefined}
              style={{ fill: c.hex }}
              d={covered(cam, size, side, 1)}
            />
          )),
        )}
      <path className={s.shade} d={box(cam, "left", 0, w, 0, h)} />
      <path className={s.skirting} d={box(cam, "right", 0, l, 0, 0.14)} />
      <path className={s.skirtingShade} d={box(cam, "left", 0, w, 0, 0.14)} />
      {holes.left.map((u) => pane("left", u))}
      {holes.right.map((u) => pane("right", u))}
      {holes.doors.map((u, i) => {
        const [kx, ky] = cam.on("right", u + 0.13, 1, 0);
        return (
          <g key={`door${doorName(i)}`}>
            <path
              className={s.frame}
              d={box(cam, "right", u - 0.07, u + 0.87, 0, holes.doorTop + 0.07)}
            />
            <path className={s.door} d={box(cam, "right", u, u + 0.8, 0, holes.doorTop)} />
            <circle className={s.knob} cx={kx} cy={ky} r={cam.scale * 0.035} />
          </g>
        );
      })}
      <path className={s.rim} d={rim} />
      {room.ceiling && (
        <g className={s.lid}>
          <polyline points={lid.map((p) => p.join(",")).join(" ")} />
          <line x1={cx} y1={cy} x2={cornerX} y2={cornerY} />
        </g>
      )}
      {room.walls && (
        <g className={s.roller} style={{ "--px": `${cam.scale / 100}` } as React.CSSProperties}>
          <polyline data-part="wire" className={s.wire} points={tool.wire} />
          <path data-part="body" d={tool.body} style={{ fill: top?.hex }} />
          <path data-part="body" d={tool.body} className={s.rollerShade} />
          <path data-part="cap" d={tool.cap} className={s.cap} />
          <polyline data-part="pole" className={s.pole} points={tool.pole} />
          <polyline data-part="grip" className={s.grip} points={tool.grip} />
        </g>
      )}
      <g className={s.sizes}>
        <text x={lx - 14} y={ly + 26} textAnchor="end">
          {m(room.length)}
        </text>
        <text x={wx + 14} y={wy + 26}>
          {m(room.width)}
        </text>
        <text x={hx - 14} y={hy + 5} textAnchor="end">
          {m(room.height)}
        </text>
      </g>
    </svg>
  );
}

const doorName = (i: number) => "abcdefgh"[i] ?? "z";
