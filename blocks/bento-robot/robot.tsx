"use client";

import { useEffect, useId, useRef } from "react";
import { rest } from "./moods";
import { type Painter, type Pose, robotPainter, type Shot } from "./robot-gl";
import { type Fit, Still } from "./still";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Left alone for this long (milliseconds), it stops blinking and the page goes quiet. */
const PATIENCE = 40000;
/** How quickly each part answers. The eyes go first, the head follows. */
const pace: Partial<Record<keyof Pose, number>> = {
  lookX: 260,
  lookY: 260,
  wide: 300,
  tall: 300,
  bend: 260,
  slant: 260,
  voice: 160,
  handle: 90,
  day: 40,
  glow: 40,
};

type Props = {
  shot: Shot;
  /** Where the drawing stands that waits for this picture. */
  fit: Fit;
  pose: Partial<Pose>;
  /** Looks at the pointer anywhere on the page, or only inside its own tile. */
  follow: "page" | "tile";
  /** Where it stands in a wide tile, 0 to 1. In a narrow one it stands in the centre. */
  middle?: number;
  label: string;
  className?: string;
};

export function Robot({ shot, fit, pose, follow, middle = 0.5, label, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const want = useRef<Partial<Pose>>(pose);
  const wake = useRef(() => {});
  const id = `nub${useId().replace(/\W/g, "")}`;

  useEffect(() => {
    want.current = pose;
    wake.current();
  }, [pose]);

  useEffect(() => {
    const el = canvas.current;
    const page = el?.getContext("2d");
    if (!el || !page) return;
    let gone = false;
    let end = () => {};
    const run = ({ paint, canvas: source, drawn }: Painter) => {
      const still = calm();
      const now: Pose = { ...rest, ...want.current };
      const speed = Object.fromEntries(Object.keys(rest).map((k) => [k, 0])) as Record<
        keyof Pose,
        number
      >;
      const keys = Object.keys(rest) as (keyof Pose)[];
      let gaze = { x: 0, y: 0 };
      let touched = performance.now();
      let blink = -1;
      let timer = 0;
      let frame = 0;
      let last = 0;
      let seen = false;
      let time = 0;
      // On slow machines the moving picture gets a little coarser; at rest it is always sharp.
      let detail = 1;
      let slow = 0;

      const place = () => (el.clientWidth > el.clientHeight * 1.4 ? middle : 0.5);
      const size = (k: number) => {
        const sharp = Math.min(1.75, Math.max(1, devicePixelRatio || 1)) * k;
        const w = Math.round(el.clientWidth * sharp);
        const h = Math.round(el.clientHeight * sharp);
        if (el.width !== w || el.height !== h) {
          el.width = w;
          el.height = h;
        }
      };
      const draw = () => {
        const shut = blink < 0 ? 1 : Math.abs(blink * 2 - 1) ** 1.5;
        paint(page, { ...now, tall: now.tall * (now.tall > 0.03 ? shut : 1) }, shot, place(), time);
      };
      const goal = (k: keyof Pose) => {
        const base = want.current[k] ?? rest[k];
        if (k === "yaw") return base + gaze.x * 0.78;
        if (k === "pitch") return base + gaze.y * 0.42;
        if (k === "lookX") return base + gaze.x * 0.085;
        if (k === "lookY") return base - gaze.y * 0.045;
        return base;
      };
      const step = (t: number) => {
        const gap = t - (last || t - 16);
        last = t;
        const dt = Math.min(0.034, gap / 1000);
        time += dt;
        let moving = now.voice > 0.01;
        for (const k of keys) {
          const to = goal(k);
          const stiff = pace[k] ?? 74;
          speed[k] += ((to - now[k]) * stiff - speed[k] * Math.sqrt(stiff) * 1.55) * dt;
          now[k] += speed[k] * dt;
          const unit = k === "bend" ? 20 : 1;
          if (Math.abs(to - now[k]) > 0.0012 * unit || Math.abs(speed[k]) > 0.004 * unit)
            moving = true;
        }
        if (blink >= 0) {
          blink += dt / 0.2;
          if (blink >= 1) blink = -1;
          moving = true;
        }
        slow = gap > 30 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 9 && detail > 0.5) {
          detail *= 0.8;
          slow = 0;
        }
        size(moving ? detail : 1);
        draw();
        frame = moving ? requestAnimationFrame(step) : 0;
      };
      const start = () => {
        if (!seen || document.hidden) return;
        if (still) {
          for (const k of keys) now[k] = goal(k);
          size(1);
          draw();
        } else if (!frame) {
          last = 0;
          frame = requestAnimationFrame(step);
        }
      };
      const stop = () => {
        cancelAnimationFrame(frame);
        frame = 0;
      };
      wake.current = () => {
        touched = performance.now();
        start();
        nap();
      };
      const nap = () => {
        clearTimeout(timer);
        if (still || !seen) return;
        timer = window.setTimeout(
          () => {
            if (performance.now() - touched > PATIENCE || document.hidden) return;
            blink = 0;
            start();
            nap();
          },
          2200 + Math.random() * 3600,
        );
      };

      const toward = (x: number, y: number) => {
        const r = el.getBoundingClientRect();
        const reach = follow === "page" ? Math.max(420, innerWidth * 0.42) : r.width * 0.5;
        const dx = (x - (r.left + r.width * place())) / reach;
        const dy = (y - (r.top + r.height * 0.42)) / Math.max(360, innerHeight * 0.5);
        gaze = { x: Math.max(-1, Math.min(1, dx)), y: Math.max(-0.8, Math.min(1, dy)) };
        wake.current();
      };
      const home = follow === "page" ? document : (el.parentElement ?? el);
      const point = (e: Event) => {
        const { clientX, clientY } = e as PointerEvent;
        toward(clientX, clientY);
      };
      const focus = (e: Event) => {
        const t = e.target as HTMLElement;
        if (!t.matches(":focus-visible")) return;
        const r = t.getBoundingClientRect();
        toward(r.left + r.width / 2, r.top + r.height / 2);
      };
      const leave = () => {
        gaze = { x: 0, y: 0 };
        wake.current();
      };
      if (!still) {
        home.addEventListener("pointermove", point, { passive: true });
        home.addEventListener("pointerdown", point, { passive: true });
      }
      home.addEventListener("focusin", focus);
      const out = follow === "page" ? document.documentElement : home;
      out.addEventListener("pointerleave", leave);

      const room = new ResizeObserver(() => {
        size(1);
        draw();
      });
      room.observe(el);
      const eye = new IntersectionObserver(
        ([e]) => {
          seen = e.isIntersecting;
          if (seen) wake.current();
          else {
            stop();
            clearTimeout(timer);
          }
        },
        { rootMargin: "80px" },
      );
      eye.observe(el);
      // Only now the drawing may go. It comes back if the graphics card gives up.
      size(1);
      draw();
      drawn().then((ok) => {
        if (ok && !gone) el.dataset.live = "";
      });
      const lost = () => {
        delete el.dataset.live;
      };
      source.addEventListener("webglcontextlost", lost);
      const hide = () => (document.hidden ? stop() : wake.current());
      document.addEventListener("visibilitychange", hide);
      end = () => {
        source.removeEventListener("webglcontextlost", lost);
        delete el.dataset.live;
        stop();
        clearTimeout(timer);
        wake.current = () => {};
        home.removeEventListener("pointermove", point);
        home.removeEventListener("pointerdown", point);
        home.removeEventListener("focusin", focus);
        out.removeEventListener("pointerleave", leave);
        room.disconnect();
        eye.disconnect();
        document.removeEventListener("visibilitychange", hide);
      };
    };
    robotPainter().then((painter) => {
      if (painter && !gone) run(painter);
    });
    return () => {
      gone = true;
      end();
    };
  }, [shot, follow, middle]);

  return (
    <>
      <canvas ref={canvas} className={className} role="img" aria-label={label} />
      <Still id={id} pose={pose} shot={shot} fit={fit} middle={middle} />
    </>
  );
}
