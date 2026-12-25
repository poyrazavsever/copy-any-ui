"use client";

import { useEffect, useRef, useState } from "react";
import type { Kind, Rect } from "./boards";
import s from "./game-animals.module.css";

type Props = {
  rect: Rect;
  kind?: Kind;
  right: boolean;
  /** Where the hand is, past the last whole square. Only while dragging. */
  pull?: { l: number; t: number; r: number; b: number };
  /** Two outlines on this bed are taken by another one: it gives way. */
  pale?: boolean;
  leaving?: boolean;
  onGone?: () => void;
};

const GAP = 4;
const EDGE = ["l", "t", "r", "b"] as const;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The outline of a bed whose sides bow in or out by x and y. */
const outline = (l: number, t: number, r: number, b: number, x: number, y: number) => {
  const q = Math.min(24, (r - l) / 2, (b - t) / 2);
  const w = (r - l - q * 2) / 3;
  const h = (b - t - q * 2) / 3;
  const X = x * 1.33;
  const Y = y * 1.33;
  return (
    `M${l + q} ${t}C${l + q + w} ${t - Y} ${r - q - w} ${t - Y} ${r - q} ${t}Q${r} ${t} ${r} ${t + q}` +
    `C${r + X} ${t + q + h} ${r + X} ${b - q - h} ${r} ${b - q}Q${r} ${b} ${r - q} ${b}` +
    `C${r - q - w} ${b + Y} ${l + q + w} ${b + Y} ${l + q} ${b}Q${l} ${b} ${l} ${b - q}` +
    `C${l - X} ${b - q - h} ${l - X} ${t + q + h} ${l} ${t + q}Q${l} ${t} ${l + q} ${t}Z`
  );
};

/**
 * A bed made of dough. Each of its four sides runs on its own spring, and what it gains in one
 * direction it takes from the other: the long sides pinch while it is pulled and wobble after.
 */
export function Dough({ rect, kind, right, pull, pale, leaving, onGone }: Props) {
  const parts = useRef<(SVGPathElement | null)[]>([]);
  const frame = useRef(0);
  const body = useRef<{ at: number[]; v: number[]; bow: number[]; bv: number[] }>(null);
  const goal = useRef([0, 0, 0, 0]);
  const cells = useRef([1, 1]);
  const whole = [
    rect.c * 100 + GAP,
    rect.r * 100 + GAP,
    (rect.c + rect.w) * 100 - GAP,
    (rect.r + rect.h) * 100 - GAP,
  ];
  // The first drawing only: from then on the spring writes the paths.
  const [still] = useState(() => shapes(whole, [0, 0], [rect.w, rect.h]));
  const target = whole.map((v, i) => v + (pull?.[EDGE[i]] ?? 0));

  const step = () => {
    const o = body.current;
    if (!o) return;
    let moving = false;
    for (let n = 0; n < 2; n++) {
      const dt = 1 / 120;
      for (let i = 0; i < 4; i++) {
        o.v[i] += ((goal.current[i] - o.at[i]) * 520 - o.v[i] * 30) * dt;
        o.at[i] += o.v[i] * dt;
      }
      const grow = [o.v[2] - o.v[0], o.v[3] - o.v[1]];
      for (let i = 0; i < 2; i++) {
        // Wider means a thinner waist: the growth of one side pushes on the other.
        o.bv[i] += (-o.bow[i] * 420 - o.bv[i] * 13 - grow[1 - i] * 5.2) * dt;
        o.bow[i] = Math.max(-15, Math.min(12, o.bow[i] + o.bv[i] * dt));
      }
    }
    for (let i = 0; i < 4; i++)
      if (Math.abs(o.v[i]) > 1 || Math.abs(goal.current[i] - o.at[i]) > 0.15) moving = true;
    for (let i = 0; i < 2; i++)
      if (Math.abs(o.bv[i]) > 1 || Math.abs(o.bow[i]) > 0.12) moving = true;
    if (!moving) {
      o.at = [...goal.current];
      o.bow = [0, 0];
    }
    shapes(o.at, o.bow, cells.current).forEach((d, i) => {
      parts.current[i]?.setAttribute("d", d);
    });
    frame.current = moving ? requestAnimationFrame(step) : 0;
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: the spring follows every new drawing
  useEffect(() => {
    goal.current = target;
    cells.current = [rect.w, rect.h];
    if (!body.current) {
      const x = (target[0] + target[2]) / 2;
      const y = (target[1] + target[3]) / 2;
      const from = calm() || right ? target : [x - 30, y - 30, x + 30, y + 30];
      body.current = { at: [...from], v: [0, 0, 0, 0], bow: [0, 0], bv: [0, 0] };
    }
    if (calm()) Object.assign(body.current, { at: [...target], v: [0, 0, 0, 0] });
    if (!frame.current) frame.current = requestAnimationFrame(step);
  }, [...target, rect.w, rect.h]);

  // The animal drops in: one soft bounce.
  const was = useRef(right);
  useEffect(() => {
    if (right && !was.current && body.current && !calm()) {
      body.current.bv = [330, 230];
      if (!frame.current) frame.current = requestAnimationFrame(step);
    }
    was.current = right;
  });
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  return (
    <g
      className={s.bed}
      data-kind={kind ?? "plain"}
      data-right={right || undefined}
      data-pale={pale || undefined}
      data-leaving={leaving || undefined}
      data-pulled={!!pull || undefined}
      onAnimationEnd={leaving ? onGone : undefined}
    >
      {still.map((d, i) => (
        <path
          key={names[i]}
          ref={(el) => {
            parts.current[i] = el;
          }}
          className={s[names[i]]}
          d={d}
        />
      ))}
    </g>
  );
}

const names = ["shade", "lip", "top", "seams", "shine"] as const;

function shapes([l, t, r, b]: number[], [x, y]: number[], [w, h]: number[]) {
  let seams = "";
  for (let i = 1; i < w; i++) seams += `M${l + ((r - l) * i) / w} ${t + 16}V${b - 22}`;
  for (let i = 1; i < h; i++) seams += `M${l + 16} ${t + ((b - t) * i) / h}H${r - 16}`;
  return [
    outline(l + 2, t + 8, r - 2, b + 6, x, y),
    outline(l, t, r, b, x, y),
    outline(l + 1.5, t + 1.5, r - 1.5, b - 8, x, y),
    seams,
    `M${l + 10} ${t + 29}Q${l + 10} ${t + 10 - y * 0.2} ${l + 29} ${t + 10 - y * 0.3}M${l + 38} ${t + 10 - y * 0.4}h3`,
  ];
}
