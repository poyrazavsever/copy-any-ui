"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Frame, Lens } from "./goods";
import { outline } from "./model";
import s from "./product-glasses.module.css";
import { type Look, makeScene, type Pose } from "./scene";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Left alone for this long (seconds), the water stops glittering and the page goes quiet. */
const PATIENCE = 9;
/** How the glasses lie when nobody touches them: a three-quarter view. */
const REST = { yaw: -0.42, pitch: 0.13, roll: 0.035 };

/** The first screen: words on white, a view beside them, and one pair of glasses over both. */
export function Stage({
  lens,
  frame,
  children,
}: {
  lens: Lens;
  frame: Frame;
  children: ReactNode;
}) {
  const box = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const wear = useRef((_l: Lens, _f: Frame) => {});
  const first = useRef({ lens, frame });
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const [el, paper, pane, grip] = [box.current, canvas.current, panel.current, handle.current];
    if (!el || !paper || !pane || !grip) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ready = 0;
    let shown = 0;
    const scene = makeScene(paper, () => {
      ready = 1;
      paper.dataset.on = "";
      wake();
    });
    if (!scene) {
      setFlat(true);
      return;
    }
    let [w, h] = [1, 1];
    let view = { x: 0, y: 0, w: 1, h: 1 };
    const home = { x: 0, y: 0 };
    const pose: Pose = { x: 0, y: 0, unit: 40, ...REST };
    const pace = { x: 0, y: 0, yaw: 0, pitch: 0, roll: 0 };
    const goal = { x: 0, y: 0, yaw: REST.yaw, pitch: REST.pitch, roll: REST.roll };
    /** Where they were put, as a share of the way from home, so that a new window size keeps it. */
    const put = { x: 0, y: 0 };
    let held: { dx: number; dy: number } | null = null;
    /** Taken in hand once, they are held up to look through and no longer lie on their side. */
    let raised = 0;
    const lenses: Look = { was: first.current.lens, now: first.current.lens, turned: 1 };
    const frames: Look = { was: first.current.frame, now: first.current.frame, turned: 1 };
    let [frame_, last, time, alone, seen] = [0, 0, 0, 0, true];

    const show = () => {
      scene.draw(pose, lenses, frames, time, shown * shown * (3 - 2 * shown));
      const [gw, gh] = [pose.unit * 12.6, pose.unit * 5.6];
      grip.style.width = `${gw}px`;
      grip.style.height = `${gh}px`;
      grip.style.transform = `translate(${pose.x - gw / 2}px, ${pose.y - gh / 2}px)`;
    };
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - (last || now - 16)) / 1000);
      last = now;
      alone += dt;
      let busy = held !== null;
      if (ready && shown < 1) {
        shown = still ? 1 : Math.min(1, shown + dt / 0.7);
        busy = true;
      }
      for (const look of [lenses, frames])
        if (look.turned < 1) {
          look.turned = still ? 1 : Math.min(1, look.turned + dt / 0.75);
          busy = true;
        }
      const far = { x: goal.x + home.x, y: goal.y + home.y };
      if (still) {
        Object.assign(pose, far);
        [pose.yaw, pose.pitch, pose.roll] = [goal.yaw, goal.pitch, goal.roll];
      } else {
        // Speed turns them: they lean into the way they go.
        const want = {
          ...far,
          yaw: goal.yaw + clamp(pace.x / 2600, -0.42, 0.42),
          pitch: goal.pitch + clamp(pace.y / 3000, -0.35, 0.35),
          roll: goal.roll + clamp(pace.x / 6500, -0.16, 0.16),
        };
        for (const k of ["x", "y", "yaw", "pitch", "roll"] as const) {
          const line = k === "x" || k === "y";
          const [pull, drag] = line ? (held ? [420, 38] : [120, 19]) : [70, 12.5];
          for (let n = 0; n < 2; n++) {
            pace[k] += ((want[k] - pose[k]) * pull - pace[k] * drag) * (dt / 2);
            pose[k] += pace[k] * (dt / 2);
          }
          if (Math.abs(want[k] - pose[k]) > (line ? 0.1 : 0.0006)) busy = true;
          if (Math.abs(pace[k]) > (line ? 1 : 0.004)) busy = true;
        }
      }
      const glitter = !still && alone < PATIENCE;
      if (glitter) time += dt * Math.min(1, (PATIENCE - alone) / 2);
      show();
      frame_ = (busy || glitter) && seen && !document.hidden ? requestAnimationFrame(step) : 0;
      if (!frame_) last = 0;
    };
    const wake = () => {
      if (!frame_ && seen && !document.hidden) frame_ = requestAnimationFrame(step);
    };

    const measure = () => {
      const [a, b] = [el.getBoundingClientRect(), pane.getBoundingClientRect()];
      if (!a.width || !b.width) return;
      const old = pose.unit;
      const fresh = w === 1;
      [w, h] = [a.width, a.height];
      view = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
      const wide = view.w < w - 1;
      pose.unit = wide
        ? Math.min(w * 0.0372, h * 0.068, 78)
        : Math.min(w * 0.063, view.h * 0.1, 46);
      home.x = wide ? view.x + view.w * 0.32 : w * 0.45;
      home.y = wide ? view.y + view.h * 0.5 : view.y + view.h * 0.62;
      goal.x = put.x * view.w;
      goal.y = put.y * view.h;
      if (fresh || old !== pose.unit) {
        pose.x = home.x + goal.x;
        pose.y = home.y + goal.y;
        pace.x = pace.y = 0;
      }
      scene.size(w, h, Math.min(devicePixelRatio || 1, w > 1700 ? 1.25 : 1.75), view);
      show();
      wake();
    };

    /** They may hang over the edge of the view, but not lie down on the words for good. */
    const settle = () => {
      const [half, tall] = [pose.unit * 6.3, pose.unit * 2.8];
      const wide = view.w < w - 1;
      const x = clamp(home.x + goal.x, wide ? view.x + half * 0.35 : half * 0.5, w - half * 0.5);
      const y = clamp(home.y + goal.y, view.y + tall * 0.6, view.y + view.h - tall * 0.5);
      goal.x = x - home.x;
      goal.y = y - home.y;
      put.x = goal.x / view.w;
      put.y = goal.y / view.h;
    };
    const face = (x: number, y: number) => {
      const [dx, dy] = [(x - pose.x) / w, (y - pose.y) / h];
      const most = raised ? 0.34 : 0.62;
      goal.yaw = REST.yaw * (1 - raised) + clamp(dx * 1.5, -most, most);
      goal.pitch = REST.pitch * (1 - raised) + clamp(dy * 0.8, -0.34, 0.34);
      goal.roll = REST.roll * (1 - raised);
    };
    const local = (e: PointerEvent) => {
      const a = el.getBoundingClientRect();
      return [e.clientX - a.left, e.clientY - a.top];
    };
    const down = (e: PointerEvent) => {
      if (e.button) return;
      const [x, y] = local(e);
      grip.setPointerCapture(e.pointerId);
      held = { dx: home.x + goal.x - x, dy: home.y + goal.y - y };
      raised = 1;
      goal.yaw = goal.pitch = goal.roll = 0;
      grip.dataset.held = "";
      alone = 0;
      wake();
    };
    const move = (e: PointerEvent) => {
      const [x, y] = local(e);
      alone = 0;
      if (held) {
        goal.x = x + held.dx - home.x;
        goal.y = y + held.dy - home.y;
      } else if (e.pointerType === "mouse" && !still) face(x, y);
      wake();
    };
    const up = () => {
      if (!held) return;
      held = null;
      delete grip.dataset.held;
      settle();
      wake();
    };
    const away = () => {
      if (held || still) return;
      face(pose.x, pose.y);
      wake();
    };
    const key = (e: KeyboardEvent) => {
      const by = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      }[e.key];
      if (!by) return;
      e.preventDefault();
      raised = 1;
      goal.yaw = goal.pitch = goal.roll = 0;
      goal.x += by[0] * 48;
      goal.y += by[1] * 48;
      settle();
      alone = 0;
      wake();
    };

    wear.current = (l, f) => {
      for (const [look, next] of [
        [lenses, l],
        [frames, f],
      ] as const) {
        if (look.now === next) continue;
        // Changed again half-way: the colour that covers more becomes the ground.
        if (look.turned > 0.5) look.was = look.now;
        look.now = next;
        look.turned = 0;
      }
      alone = 0;
      wake();
    };

    measure();
    const fit = new ResizeObserver(measure);
    fit.observe(el);
    fit.observe(pane);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    eye.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", away);
    grip.addEventListener("pointerdown", down);
    grip.addEventListener("pointerup", up);
    grip.addEventListener("pointercancel", up);
    grip.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(frame_);
      scene.free();
      fit.disconnect();
      eye.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", away);
      grip.removeEventListener("pointerdown", down);
      grip.removeEventListener("pointerup", up);
      grip.removeEventListener("pointercancel", up);
      grip.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  useEffect(() => wear.current(lens, frame), [lens, frame]);

  return (
    <section className={s.stage} ref={box} aria-label="Noon sunglasses">
      <div className={s.view} ref={panel} />
      {children}
      <canvas className={s.paper} ref={canvas} hidden={flat} />
      {flat ? (
        <svg className={s.flat} viewBox="-7 -3.4 14 6.8" role="img">
          <title>{`Noon in ${frame.name} with ${lens.name} lenses`}</title>
          {[-1, 1].map((side) => (
            <path
              key={side}
              d={outline(side, 0.2)}
              style={{
                fill: `rgb(${lens.tint.map((v) => Math.round(v * 150)).join(" ")} / 0.78)`,
              }}
            />
          ))}
          <path d="M-0.900 -0.900Q0 -1.500 0.900 -0.900" />
        </svg>
      ) : (
        <button
          ref={handle}
          type="button"
          className={s.handle}
          aria-label="Sunglasses. Drag them over the view, or move them with the arrow keys"
        />
      )}
    </section>
  );
}
