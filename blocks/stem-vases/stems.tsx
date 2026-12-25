"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { PLANTS, TUBES, type V3 } from "./plants";
import { createScene, type Scene } from "./scene";
import s from "./stem-vases.module.css";

const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Reads a colour token as light, three numbers from 0 to 1. */
function readColor(el: Element, name: string): V3 {
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return [0.6, 0.6, 0.6];
  c.fillStyle = getComputedStyle(el).getPropertyValue(name).trim();
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return [r, g, b].map((v) => (v / 255) ** 2.2) as V3;
}

export function Stems({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handles = useRef<(HTMLButtonElement | null)[]>([]);
  const scene = useRef<Scene>(null);
  const wake = useRef(() => {});
  const [places, setPlaces] = useState(PLANTS.map((p) => p.tube));
  const [said, setSaid] = useState("");

  const settle = useCallback((stem: number, tube: number) => {
    setPlaces((now) => now.map((t, i) => (i === stem ? tube : t)));
    setSaid(`${PLANTS[stem].name} stands in tube ${tube + 1}`);
  }, []);

  useEffect(() => {
    const box = stage.current;
    const el = canvas.current;
    if (!box || !el) return;
    const world = createScene(el, readColor(box, "--sec-floor"), (i, x, y) => {
      const h = handles.current[i];
      if (h)
        h.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    });
    scene.current = world;
    if (!world) return;
    const { hand } = world;
    let frame = 0;
    let last = 0;
    let quiet = 0;
    let seen = true;
    // Sharper than the screen: thin stems need it.
    const best = Math.min(2, (devicePixelRatio || 1) * 1.5);
    let ratio = best;
    const fit = (r: number) => world.size(box.clientWidth, box.clientHeight, r);
    let slow = 0;
    let soft = false;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const calm = isCalm();
      const parts = Math.max(1, Math.round(dt / 0.0056));
      let going = 0;
      for (let i = 0; i < parts; i++) going = Math.max(going, world.step(dt / parts, calm));
      const fade = Math.exp(-dt * 14);
      hand.vx *= fade;
      hand.vy *= fade;
      world.draw(now / 1000);
      // On a slow machine, fewer pixels are better than fewer frames.
      slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 24 && ratio > 1) {
        ratio = Math.max(1, ratio * 0.75);
        slow = 0;
        fit(ratio);
      }
      quiet = going < 0.06 && hand.stem < 0 ? quiet + 1 : 0;
      frame = quiet < 20 && seen && !document.hidden ? requestAnimationFrame(loop) : 0;
      if (!frame && ratio < best) {
        // Everything stands still: one last picture at full sharpness.
        fit(best);
        world.draw(now / 1000);
        soft = true;
      }
    };
    const start = () => {
      quiet = 0;
      if (frame || !seen || document.hidden) return;
      if (soft) fit(ratio);
      soft = false;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    wake.current = start;

    const watch = new ResizeObserver(() => {
      fit(ratio);
      world.draw(performance.now() / 1000);
      start();
    });
    watch.observe(box);
    const near = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start();
    });
    near.observe(box);
    document.addEventListener("visibilitychange", start);
    if (!isCalm()) world.breathe();

    const place = (e: PointerEvent | Touch) => {
      const b = box.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top] as const;
    };
    let when = 0;
    const move = (e: PointerEvent) => {
      const [x, y] = place(e);
      const now = performance.now();
      const dt = Math.max(0.006, (now - when) / 1000);
      if (hand.on && dt < 0.12) {
        hand.vx += ((x - hand.x) / dt - hand.vx) * 0.5;
        hand.vy += ((y - hand.y) / dt - hand.vy) * 0.5;
      }
      when = now;
      hand.x = x;
      hand.y = y;
      hand.on = true;
      if (hand.stem < 0 && e.pointerType === "mouse")
        box.dataset.over = String(
          !(e.target as Element).closest("a") && world.find(x, y, 26).stem >= 0,
        );
      start();
    };
    const down = (e: PointerEvent) => {
      if (e.button || (e.target as Element).closest("a")) return;
      const [x, y] = place(e);
      hand.x = x;
      hand.y = y;
      const hit = world.find(x, y, e.pointerType === "mouse" ? 28 : 40);
      if (hit.stem < 0) return;
      e.preventDefault();
      box.setPointerCapture(e.pointerId);
      world.grab(hit.stem, hit.joint);
      box.dataset.held = "true";
      start();
    };
    const up = (e: PointerEvent) => {
      const stem = hand.stem;
      box.dataset.held = "false";
      if (stem >= 0) settle(stem, world.release());
      if (e.pointerType !== "mouse") hand.on = false;
      start();
    };
    const leave = () => {
      if (hand.stem < 0) hand.on = false;
      start();
    };
    // A finger on a stem lifts it; anywhere else it scrolls the page.
    const touch = (e: TouchEvent) => {
      const [x, y] = place(e.touches[0]);
      if (!(e.target as Element).closest("a") && world.find(x, y, 40).stem >= 0) e.preventDefault();
    };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("touchstart", touch, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      near.disconnect();
      document.removeEventListener("visibilitychange", start);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("touchstart", touch);
      wake.current = () => {};
      scene.current = null;
    };
  }, [settle]);

  const key = (e: KeyboardEvent, stem: number) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by || !scene.current) return;
    e.preventDefault();
    const tube = Math.min(TUBES.length - 1, Math.max(0, places[stem] + by));
    scene.current.send(stem, tube);
    settle(stem, tube);
    wake.current();
  };

  return (
    <div ref={stage} className={s.stage}>
      <canvas ref={canvas} className={s.canvas} />
      {children}
      <fieldset className={s.handles}>
        <legend className={s.hidden}>
          The stems. Left and right arrow keys move one to the next tube.
        </legend>
        {PLANTS.map((p, i) => (
          <button
            key={p.name}
            ref={(el) => {
              handles.current[i] = el;
            }}
            type="button"
            className={s.handle}
            aria-label={`${p.name}, in tube ${places[i] + 1} of ${TUBES.length}`}
            onKeyDown={(e) => key(e, i)}
          />
        ))}
      </fieldset>
      <p className={s.hidden} role="status">
        {said}
      </p>
    </div>
  );
}
