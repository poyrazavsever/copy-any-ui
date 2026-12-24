"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./about-lens.module.css";
import { drawBarrel } from "./barrel";
import { createOptics, type Optics, paintScene } from "./optics";

export type Strip = { src: string; name: string; alt: string };

const rest = 0.34;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

type Lens = { open: (focus?: number) => void; close: (wait: number) => void; at: () => number };

export function Focus({ title, strips }: { title: ReactNode; strips: Strip[] }) {
  const [sharp, setSharp] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const barrel = useRef<HTMLCanvasElement>(null);
  const lens = useRef<Lens | null>(null);
  const drag = useRef<{ id: number; x: number; from: number; speed: number; time: number } | null>(
    null,
  );

  useEffect(() => {
    const el = stage.current;
    const canvas = glass.current;
    const knob = barrel.current;
    if (!el || !canvas || !knob) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const heading = el.querySelector("h1");
    const pictures = [...el.querySelectorAll("img")];
    let optics: Optics | null = null;
    let alive = true;
    let frame = 0;
    let last = 0;
    let timer = 0;
    let shown = -1;
    const now = { focus: calm.matches ? rest : -0.3, speed: 0, iris: calm.matches ? 0 : 1.1 };
    const goal = { focus: rest, iris: 0 };

    const show = () => {
      optics?.draw(now.focus, now.iris);
      drawBarrel(knob, (now.focus - 0.5) / 0.52);
      ring.current?.setAttribute("aria-valuenow", String(Math.round(clamp(now.focus, 0, 1) * 100)));
      const near = clamp(Math.floor(now.focus * pictures.length), 0, pictures.length - 1);
      if (near !== shown) {
        shown = near;
        setSharp(near);
      }
    };

    const tick = (time: number) => {
      let left = Math.min((time - last) / 1000, 0.05);
      last = time;
      while (left > 0) {
        const dt = Math.min(left, 1 / 120);
        left -= dt;
        // A slow, well damped spring: glass is heavy.
        now.speed += ((goal.focus - now.focus) * 70 - now.speed * 15) * dt;
        now.focus += now.speed * dt;
        now.iris += (goal.iris - now.iris) * (1 - Math.exp(-(goal.iris > now.iris ? 9 : 2.6) * dt));
      }
      const busy =
        Math.abs(goal.focus - now.focus) > 0.0003 ||
        Math.abs(now.speed) > 0.001 ||
        Math.abs(goal.iris - now.iris) > 0.003;
      if (!busy) Object.assign(now, { focus: goal.focus, speed: 0, iris: goal.iris });
      show();
      frame = busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (calm.matches) {
        Object.assign(now, { focus: goal.focus, speed: 0, iris: goal.iris });
        show();
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const build = () => {
      if (!alive || !heading) return;
      if (optics) {
        // Large screens get fewer pixels per point, the picture is the same.
        const ratio = Math.min(devicePixelRatio || 1, 2, 3200 / el.clientWidth);
        const scene = paintScene(el, heading, pictures, ratio);
        if (scene) optics.load(scene.canvas, scene.width, scene.height, ratio);
      }
      show();
    };

    // The page is complete without this. Once the scene is painted, the glass takes over.
    Promise.all([document.fonts.ready, ...pictures.map((p) => p.decode().catch(() => {}))]).then(
      () => {
        if (!alive) return;
        optics = createOptics(canvas);
        build();
        if (optics) el.dataset.ready = "";
        wake();
      },
    );
    const lost = () => {
      optics = null;
      delete el.dataset.ready;
    };
    canvas.addEventListener("webglcontextlost", lost);
    const watch = new ResizeObserver(build);
    watch.observe(el);

    lens.current = {
      open(focus) {
        clearTimeout(timer);
        if (focus !== undefined) goal.focus = clamp(focus, 0, 1);
        goal.iris = 1;
        wake();
      },
      close(wait) {
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          goal.iris = 0;
          wake();
        }, wait);
      },
      at: () => goal.focus,
    };
    return () => {
      alive = false;
      lens.current = null;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      watch.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, []);

  /** On the pictures the plane of focus follows the pointer. A finger has to drag. */
  const over = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" && !e.buttons) return;
    const r = e.currentTarget.getBoundingClientRect();
    lens.current?.open((e.clientX - r.left) / r.width);
    lens.current?.close(1100);
  };

  const grab = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const from = lens.current?.at() ?? rest;
    drag.current = { id: e.pointerId, x: e.clientX, from, speed: 0, time: e.timeStamp };
    lens.current?.open();
  };
  const turn = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    const width = e.currentTarget.clientWidth;
    const before = lens.current?.at() ?? rest;
    // Phones need less travel: half the width takes you across.
    const next = clamp(d.from + ((e.clientX - d.x) / width) * (width < 700 ? 1.6 : 1), 0, 1);
    const time = Math.max(1, e.timeStamp - d.time);
    d.speed = d.speed * 0.6 + ((next - before) / time) * 0.4;
    d.time = e.timeStamp;
    lens.current?.open(next);
  };
  const release = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    const still = e.timeStamp - d.time > 80;
    lens.current?.open((lens.current?.at() ?? rest) + (still ? 0 : d.speed * 130));
    lens.current?.close(900);
  };

  const keys = (e: KeyboardEvent) => {
    const at = lens.current?.at() ?? rest;
    const to = {
      ArrowRight: at + 0.05,
      ArrowUp: at + 0.05,
      ArrowLeft: at - 0.05,
      ArrowDown: at - 0.05,
      PageUp: at + 0.2,
      PageDown: at - 0.2,
      Home: 0,
      End: 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    lens.current?.open(to);
    lens.current?.close(1100);
  };

  return (
    <>
      <div
        ref={stage}
        className={s.stage}
        onPointerMove={over}
        onPointerLeave={() => lens.current?.close(300)}
      >
        <h1 className={s.title}>{title}</h1>
        <ul className={s.strips}>
          {strips.map((p, i) => (
            <li key={p.name} data-sharp={sharp === i || undefined}>
              {/* biome-ignore lint/performance/noImgElement: static block */}
              <img src={p.src} width={600} height={900} alt={p.alt} />
              <span>{p.name}</span>
            </li>
          ))}
        </ul>
        {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas takes no focus */}
        <canvas ref={glass} className={s.glass} aria-hidden="true" />
      </div>
      <div
        ref={ring}
        className={s.ring}
        role="slider"
        tabIndex={0}
        aria-label="Focus ring"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(rest * 100)}
        aria-valuetext={`${strips[sharp].name} in focus`}
        onPointerDown={grab}
        onPointerMove={turn}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={keys}
      >
        {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas takes no focus */}
        <canvas ref={barrel} aria-hidden="true" />
        <i aria-hidden="true" />
      </div>
      <p className={s.hint}>Turn the ring to focus</p>
    </>
  );
}
