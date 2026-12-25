"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { bend, frontShare, frontWidth, STEPS } from "./loop";
import { painter } from "./paint";
import { PRINT, print, prints } from "./prints";
import s from "./ribbon-gallery.module.css";

const SLOTS = prints.length;
const START = 0;
/** Left alone for this long (seconds), the ribbon comes to rest and the page goes quiet. */
const PATIENCE = 14;
const wrap = (i: number) => ((i % SLOTS) + SLOTS) % SLOTS;
/** The travel at which picture `i` lies in the middle of the front. */
const travelTo = (i: number) => frontShare * SLOTS - 0.5 - i;

export function Ribbon({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLSpanElement>(null);
  const go = useRef((_: number) => {});
  const [front, setFront] = useState(START);
  const [flat, setFlat] = useState(false);
  const [said, setSaid] = useState("");

  useEffect(() => {
    const el = root.current;
    const pane = canvas.current;
    const words = over.current;
    if (!el || !pane || !words) return;
    const css = getComputedStyle(el);
    const paint = painter(pane, prints, {
      back: css.getPropertyValue("--sec-paper"),
      light: css.getPropertyValue("--sec-ink-light"),
      dark: css.getPropertyValue("--sec-fg"),
    });
    if (!paint) {
      setFlat(true);
      go.current = (by) => setFront((f) => wrap(f + by));
      return;
    }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shape = new Float32Array((STEPS + 1) * 16);
    const ready = prints.map(() => 0);
    const loaded = prints.map(() => false);
    const pose = { wring: 0, sway: 0, yaw: 0, pitch: 0, open: still ? 1 : 0 };
    const lean = { x: 0, y: 0 };
    let gone = false;
    let travel = travelTo(START) - (still ? 0 : 1.6);
    let speed = still ? 0 : 2.4;
    let wringSpeed = 0;
    let goal: number | null = still ? travelTo(START) : null;
    let rest = 0;
    let alone = 0;
    let shown = START;
    let held: { x: number; from: number; at: number; moved: number } | null = null;
    let last = 0;
    let frame = 0;
    let seen = true;
    let sharp = Math.min(2, devicePixelRatio || 1);
    let slow = 0;
    let size = { w: 1, h: 1, unit: 1, x: 0, y: 0 };

    const draw = () => {
      bend(shape, pose);
      paint.draw(shape, {
        unit: size.unit * sharp,
        x: size.x * sharp,
        y: size.y * sharp,
        travel,
        ready,
      });
    };

    const step = (now: number) => {
      const real = now - (last || now - 16);
      last = now;
      const dt = Math.min(0.04, real / 1000);
      slow = real > 26 && real < 200 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40 && sharp > 1) {
        slow = 0;
        sharp = 1;
        measure();
      }
      let busy = held !== null;
      alone += dt;
      for (let i = 0; i < SLOTS; i++)
        if (loaded[i] && ready[i] < 1) {
          ready[i] = still ? 1 : Math.min(1, ready[i] + dt * 2.4);
          busy = true;
        }
      if (still) {
        if (goal !== null) travel = goal;
      } else {
        pose.open = Math.min(1, pose.open + dt / 1.5);
        pose.sway += dt * 0.45 * Math.max(0, Math.min(1, (PATIENCE + 2 - alone) / 2));
        if (held) speed += ((held.at - held.from) / Math.max(dt, 0.008) - speed) * 0.25;
        else if (goal !== null) {
          speed += ((goal - travel) * 34 - speed * 10.5) * dt;
          if (Math.abs(goal - travel) < 0.002 && Math.abs(speed) < 0.01) {
            goal = null;
            rest = 3.5;
          }
        } else if (rest > 0) {
          rest -= dt;
          speed *= Math.exp(-dt * 6);
        } else {
          // Left alone it slows down to a stroll and never quite stops.
          const stroll = alone < PATIENCE ? 0.11 : 0;
          speed += (stroll - speed) * (1 - Math.exp(-dt * 1.35));
        }
        if (held) {
          travel += held.at - held.from;
          held.from = held.at;
        } else travel += speed * dt;
        // Fast travel wrings the band; it springs back when the speed is gone.
        const twist = Math.max(-1.15, Math.min(1.15, speed * 0.2 - 0.022));
        wringSpeed += ((twist - pose.wring) * 60 - wringSpeed * 9) * dt;
        pose.wring += wringSpeed * dt;
        pose.yaw += (lean.x * 0.1 - pose.yaw) * (1 - Math.exp(-dt * 3));
        pose.pitch += (lean.y * 0.07 - pose.pitch) * (1 - Math.exp(-dt * 3));
      }
      const now_ = wrap(Math.floor(frontShare * SLOTS - travel));
      if (now_ !== shown) {
        shown = now_;
        setFront(now_);
      }
      draw();
      const asleep = alone > PATIENCE + 5 && !busy && goal === null && Math.abs(speed) < 0.004;
      frame = (still && !busy) || asleep ? 0 : requestAnimationFrame(step);
    };
    const start = () => {
      alone = 0;
      if (gone || frame || !seen || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(step);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    /** Prints the front words on a sheet, letter by letter where the page has them. */
    const letter = () => {
      const sheet = document.createElement("canvas");
      sheet.width = pane.width;
      sheet.height = pane.height;
      const c = sheet.getContext("2d");
      const text = words.firstChild;
      if (!c || !text) return;
      const home = el.getBoundingClientRect();
      const look = getComputedStyle(words);
      c.fillStyle = "#000";
      c.fillRect(0, 0, sheet.width, sheet.height);
      c.scale(sharp, sharp);
      c.fillStyle = "#fff";
      c.font = `${look.fontWeight} expanded ${look.fontSize} ${look.fontFamily}`;
      const range = document.createRange();
      const letters = text.textContent ?? "";
      for (let i = 0; i < letters.length; i++) {
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const box = range.getBoundingClientRect();
        const up = c.measureText(letters[i]).fontBoundingBoxAscent;
        c.fillText(letters[i], box.left - home.left, box.top - home.top + up);
      }
      paint.words(sheet);
      sheet.width = 1;
    };
    const measure = () => {
      if (gone) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const unit = Math.max(Math.min(w * 0.72, h * 1.25), Math.min(w * 1.62, h * 0.92));
      size = { w, h, unit, x: w * 0.5, y: h * (w < 700 ? 0.47 : 0.5) };
      paint.size(Math.round(w * sharp), Math.round(h * sharp));
      letter();
      draw();
    };

    // One picture per frame, the front one first, so that the page never stalls.
    let printed = 0;
    const press = () => {
      if (gone || printed >= SLOTS) return;
      const i = wrap(START + (printed % 2 ? 1 : -1) * Math.ceil(printed / 2));
      paint.picture(i, print(i));
      loaded[i] = true;
      printed++;
      start();
      requestAnimationFrame(press);
    };
    press();

    /** Which picture lies under this point? The nearest layer wins. */
    const pick = (x: number, y: number) => {
      const px = (i: number, side: number) => {
        const k = i * 16 + side * 8;
        return [
          size.x + (shape[k] / shape[k + 2]) * size.unit,
          size.y - (shape[k + 1] / shape[k + 2]) * size.unit,
        ];
      };
      let best = 99;
      let found: number | null = null;
      for (let i = 0; i < STEPS; i++) {
        const quad = [px(i, 0), px(i + 1, 0), px(i + 1, 1), px(i, 1)];
        let sign = 0;
        const inside = quad.every(([ax, ay], j) => {
          const [bx, by] = quad[(j + 1) % 4];
          const side = Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax));
          if (!sign) sign = side;
          return side === sign || side === 0;
        });
        if (inside && shape[i * 16 + 2] < best) {
          best = shape[i * 16 + 2];
          found = Math.floor(((i + 0.5) / STEPS) * SLOTS - travel);
        }
      }
      return found;
    };
    const local = (e: PointerEvent) => {
      const home = el.getBoundingClientRect();
      return [e.clientX - home.left, e.clientY - home.top];
    };
    const bring = (slot: number) => {
      goal = travelTo(slot);
      rest = 0;
      setSaid(prints[wrap(slot)].name);
      start();
    };
    go.current = (by) => bring(Math.round(frontShare * SLOTS - 0.5 - (goal ?? travel)) + by);

    const down = (e: PointerEvent) => {
      if (e.button || (e.target as HTMLElement).closest("a, button")) return;
      const [x, y] = local(e);
      if (pick(x, y) === null) return;
      el.setPointerCapture(e.pointerId);
      const slot = x / (frontWidth(SLOTS) * size.unit);
      held = { x, from: slot, at: slot, moved: 0 };
      goal = null;
      el.dataset.held = "";
      start();
    };
    const move = (e: PointerEvent) => {
      const [x, y] = local(e);
      lean.x = (x / size.w - 0.5) * 2;
      lean.y = (y / size.h - 0.5) * 2;
      if (!still) start();
      if (held) {
        const to = x / (frontWidth(SLOTS) * size.unit);
        held.moved += Math.abs(x - held.x);
        held.x = x;
        held.at = to;
        if (still) {
          travel += held.at - held.from;
          held.from = held.at;
        }
      } else if (e.pointerType === "mouse") {
        const hit = !(e.target as HTMLElement).closest("a, button") && pick(x, y) !== null;
        el.toggleAttribute("data-over", hit);
      }
    };
    const up = (e: PointerEvent) => {
      if (!held) return;
      const press = held.moved < 6;
      held = null;
      delete el.dataset.held;
      const [x, y] = local(e);
      const slot = press && e.type === "pointerup" ? pick(x, y) : null;
      if (slot !== null) bring(slot);
      else if (still) bring(Math.round(frontShare * SLOTS - 0.5 - travel));
      start();
    };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const by =
        (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1);
      if (still) {
        travel -= by * 0.0016;
        goal = null;
        start();
        return;
      }
      goal = null;
      rest = 0;
      speed = Math.max(-7, Math.min(7, speed - by * 0.0075));
      start();
    };

    measure();
    pane.dataset.on = "";
    if (still) start();
    document.fonts.ready.then(measure);
    let later = 0;
    const fit = new ResizeObserver(() => {
      clearTimeout(later);
      later = window.setTimeout(measure, 60);
    });
    fit.observe(el);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start();
      else stop();
    });
    eye.observe(el);
    const hide = () => (document.hidden ? stop() : start());
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: true });
    document.addEventListener("visibilitychange", hide);
    return () => {
      gone = true;
      stop();
      clearTimeout(later);
      fit.disconnect();
      eye.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  const shown = prints[front];
  return (
    <section className={s.hero} ref={root}>
      <h1 className={s.words}>
        <span>Still things</span> <span ref={over}>keep moving</span>
      </h1>
      {flat ? (
        <div className={s.flat}>
          <canvas
            key={front}
            ref={(sheet) => {
              const c = sheet?.getContext("2d");
              if (c) shown.draw(c);
            }}
            width={PRINT.w}
            height={PRINT.h}
            role="img"
            aria-label={shown.name}
          />
        </div>
      ) : (
        <div aria-hidden="true">
          <canvas className={s.band} ref={canvas} />
        </div>
      )}
      {children}
      <div className={s.caption}>
        <button type="button" aria-label="Previous picture" onClick={() => go.current(-1)}>
          <ArrowLeft size={20} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <p key={front} aria-hidden="true">
          <span className={s.name}>
            {[...shown.name].map((c, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed word
              <i key={i} style={{ "--i": i } as CSSProperties}>
                {c}
              </i>
            ))}
          </span>
          <span className={s.year}>{shown.year}</span>
        </p>
        <button type="button" aria-label="Next picture" onClick={() => go.current(1)}>
          <ArrowRight size={20} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <span className={s.unseen} aria-live="polite">
          {said}
        </span>
      </div>
      <ul className={s.unseen}>
        {prints.map((p) => (
          <li key={p.name}>
            {p.name}, {p.year}
          </li>
        ))}
      </ul>
    </section>
  );
}
