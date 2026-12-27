"use client";

import { useCallback, useEffect, useRef } from "react";
import s from "./campsite.module.css";
import {
  type Camera,
  drawTent,
  type Light,
  PITCHED,
  type Pose,
  type Shape,
  type TentKind,
} from "./tent";

const NS = "http://www.w3.org/2000/svg";

function paint(group: SVGGElement, shapes: Shape[]) {
  while (group.childElementCount < shapes.length)
    group.append(document.createElementNS(NS, "path"));
  while (group.childElementCount > shapes.length) group.lastElementChild?.remove();
  let node = group.firstElementChild;
  for (const shape of shapes) {
    node?.setAttribute("d", shape.d);
    node?.setAttribute("fill", shape.fill);
    node?.setAttribute("stroke", shape.stroke);
    node?.setAttribute("stroke-width", String(shape.width));
    node = node?.nextElementSibling ?? null;
  }
}

/** The shapes of one still tent, for the server and for small pictures. */
export function TentShapes({ shapes }: { shapes: Shape[] }) {
  return shapes.map((shape, i) => (
    <path
      // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing, its order never changes
      key={i}
      d={shape.d}
      fill={shape.fill}
      stroke={shape.stroke}
      strokeWidth={shape.width}
    />
  ));
}

interface Part {
  at: number;
  speed: number;
}
const part = (at: number): Part => ({ at, speed: 0 });

/** One step of a damped spring. */
function pull(p: Part, goal: number, stiff: number, damp: number, dt: number) {
  p.speed += ((goal - p.at) * stiff - p.speed * damp) * dt;
  p.at += p.speed * dt;
}

/**
 * The large tent. A new kind makes the standing one drop, then the next one pitches itself:
 * poles bend up one after the other, the cloth follows late, the guy lines pull it tight.
 */
export function TentArt({
  kind,
  light,
  camera,
  subscribe,
  className,
}: {
  kind: TentKind;
  light: Light;
  camera: Camera;
  /** Tells the tent when the light has changed. */
  subscribe: (listener: (light: Light) => void) => () => void;
  className?: string;
}) {
  const cloth = useRef<SVGGElement>(null);
  const shade = useRef<SVGPathElement>(null);
  const first = useRef(drawTent(kind, PITCHED, light, camera)).current;
  const live = useRef({
    kind,
    next: kind,
    light,
    pose: PITCHED as Pose,
    frame: 0,
    time: 0,
    clock: 9,
    up: [part(1), part(1), part(1), part(1)],
    slack: part(0),
    guys: part(1),
  }).current;

  const draw = useCallback(() => {
    const drawing = drawTent(live.kind, live.pose, live.light, camera);
    if (cloth.current) paint(cloth.current, drawing.shapes);
    shade.current?.setAttribute("d", drawing.shadow);
  }, [camera, live]);

  const run = useCallback(() => {
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - live.time) / 1000 || 0.016);
      live.time = now;
      const steps = 4;
      for (let i = 0; i < steps; i++) {
        const h = dt / steps;
        live.clock += h;
        const down = live.next !== live.kind;
        const t = live.clock;
        for (const [k, pole] of live.up.entries()) {
          if (down) pull(pole, 0.03, 90, 15, h);
          else pull(pole, t > 0.12 + k * 0.17 ? 1 : 0.03, 74, 11.5, h);
        }
        pull(live.slack, down ? 1 : t > 1.12 ? 0 : 0.62, down ? 60 : 130, down ? 12 : 10, h);
        pull(live.guys, down ? 0 : t > 0.95 ? 1 : 0, down ? 220 : 38, down ? 30 : 10, h);
        if (down && live.up[0].at < 0.12 && live.up[3].at < 0.12) {
          live.kind = live.next;
          live.clock = 0;
        }
      }
      const moving = live.up.reduce((sum, p) => sum + Math.abs(p.speed), 0);
      live.pose = {
        up: live.up.map((p) => Math.max(0.02, p.at)) as Pose["up"],
        slack: Math.max(-0.06, live.slack.at),
        guys: Math.max(0, live.guys.at),
        flex: Math.max(-0.4, Math.min(0.9, live.up[0].speed * 0.16 + live.up[1].speed * 0.1)),
      };
      const still =
        live.clock > 1.4 &&
        moving + Math.abs(live.slack.speed) + Math.abs(live.guys.speed) < 0.01 &&
        Math.abs(live.guys.at - 1) < 0.01;
      if (still) live.pose = PITCHED;
      draw();
      live.frame = still ? 0 : requestAnimationFrame(tick);
    };
    if (!live.frame) {
      live.time = performance.now();
      live.frame = requestAnimationFrame(tick);
    }
  }, [draw, live]);

  useEffect(() => {
    if (live.next === kind) return;
    live.next = kind;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      live.kind = kind;
      live.pose = PITCHED;
      draw();
      return;
    }
    // Chosen again while its poles were still going down: it simply gets up again.
    if (live.kind === kind) live.clock = 0;
    run();
  }, [kind, draw, live, run]);

  useEffect(
    () =>
      subscribe((next) => {
        live.light = next;
        if (!live.frame) draw();
      }),
    [subscribe, draw, live],
  );

  useEffect(
    () => () => {
      cancelAnimationFrame(live.frame);
      live.frame = 0;
    },
    [live],
  );

  return (
    <svg viewBox="-420 -330 840 460" className={className} aria-hidden="true">
      <path ref={shade} d={first.shadow} className={s.tentShadow} />
      <radialGradient id="camp-pool">
        <stop offset="0.35" stopColor="var(--page-lantern)" />
        <stop offset="1" stopColor="var(--page-lantern)" stopOpacity="0" />
      </radialGradient>
      <ellipse cx="-60" cy="58" rx="400" ry="84" fill="url(#camp-pool)" className={s.tentPool} />
      <g ref={cloth} strokeLinejoin="round" strokeLinecap="round">
        <TentShapes shapes={first.shapes} />
      </g>
    </svg>
  );
}

const NOON: Light = {
  sun: [0.35, 0.7, 0.62],
  sunColour: [1, 0.97, 0.88],
  ambient: [0.74, 0.74, 0.78],
  lantern: 0,
};
const LATE: Light = {
  sun: [0, -1, 0],
  sunColour: [0, 0, 0],
  ambient: [0.3, 0.33, 0.42],
  lantern: 0.9,
};

/** A small tent on the spot, by day or lit from inside. */
export function smallTent(kind: TentKind, lit = false, yaw = -0.62, fine = false) {
  return drawTent(kind, PITCHED, lit ? LATE : NOON, { yaw, pitch: 0.42, scale: 20 }, fine).shapes;
}
