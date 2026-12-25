"use client";

import { useEffect, useRef } from "react";
import s from "./bento-tools.module.css";
import { type Lamp, lightLamp, type Niche, type Paint } from "./lamp";
import { makeMoves } from "./moves";
import type { Tool } from "./shapes";
import { Still } from "./still";

const habits: { tool: Tool; title: string; text: string }[] = [
  {
    tool: "bell",
    title: "We ring early",
    text: "If something slips, you hear it from us, the same day.",
  },
  {
    tool: "target",
    title: "One aim at a time",
    text: "Each month has one goal. The rest can wait.",
  },
  { tool: "plumb", title: "Straight answers", text: "Yes, no, or we will know by Friday." },
  { tool: "dial", title: "Small turns", text: "Change one thing, look, then change the next." },
  {
    tool: "lock",
    title: "It stays in here",
    text: "No case study and no name drop, unless you ask for one.",
  },
  {
    tool: "bricks",
    title: "Made to be built on",
    text: "What we leave behind is plain, written down and easy to add to.",
  },
];

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Reads a colour of the theme as light, the way the shader needs it. */
const asLight = (color: string) => {
  const hex = color.trim().replace("#", "");
  return [0, 2, 4].map((i) => (Number.parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
};

export function Tiles() {
  const grid = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const box = grid.current;
    if (!el || !box) return;
    const still = calm();
    const cards = [...box.querySelectorAll<HTMLElement>("[data-tool]")];
    const moves = makeMoves();
    const bulb = { x: 0, y: 0, vx: 0, vy: 0 };
    const goal = { x: 0, y: 0 };
    let lamp: Lamp | null = null;
    let niches: Niche[] = [];
    let paint: Paint = { wall: [0, 0, 0], glow: [1, 1, 1], radius: 20 };
    let sharp = Math.max(1.5, Math.min(1.75, devicePixelRatio || 1));
    let raf = 0;
    let last = 0;
    let slow = 0;
    let seen = true;
    let all = true;
    let held = false;
    let met: Tool | undefined = "bell";
    const busy = new Set<Tool>();

    const step = (now: number) => {
      raf = 0;
      if (!lamp) return;
      const gone = now - (last || now - 16);
      const dt = Math.min(0.034, gone / 1000);
      last = now;
      // A weak graphics chip gets fewer pixels rather than fewer frames.
      slow = gone > 30 && gone < 300 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 14 && sharp > 0.6) {
        slow = 0;
        sharp = Math.max(0.6, sharp * 0.75);
        lamp.size(box.clientWidth, box.clientHeight, sharp);
        all = true;
      }
      // The lamp hangs a little behind the hand.
      if (still) Object.assign(bulb, goal);
      else {
        for (let i = 0; i < 2; i++) {
          bulb.vx += ((goal.x - bulb.x) * 150 - bulb.vx * 21) * (dt / 2);
          bulb.vy += ((goal.y - bulb.y) * 150 - bulb.vy * 21) * (dt / 2);
          bulb.x += (bulb.vx * dt) / 2;
          bulb.y += (bulb.vy * dt) / 2;
        }
      }
      const drifting =
        Math.hypot(goal.x - bulb.x, goal.y - bulb.y) + Math.hypot(bulb.vx, bulb.vy) * 0.05 > 0.3;
      const now2 = new Set(busy);
      for (const tool of now2) {
        let more = false;
        for (let i = 0; i < 4; i++) more = moves[tool].step(dt / 4);
        if (!more) busy.delete(tool);
      }
      const every = all || drifting;
      lamp.draw(niches, bulb, moves, paint, (n) => every || now2.has(n.tool));
      all = false;
      if (box.dataset.live === undefined) {
        // Not on show yet: no use moving.
        busy.clear();
        return;
      }
      if (drifting || busy.size) start();
    };
    const start = () => {
      if (!raf && seen && !document.hidden && lamp) raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf) last = 0;
      start();
    };
    const nudge = (tool: Tool, side: number) => {
      if (still) return;
      moves[tool].nudge(side);
      busy.add(tool);
      wake();
    };

    const measure = () => {
      const all_ = box.getBoundingClientRect();
      const style = getComputedStyle(box);
      const radius = Number.parseFloat(getComputedStyle(cards[0]).borderTopLeftRadius);
      paint = {
        wall: asLight(style.getPropertyValue("--sec-tile")),
        glow: asLight(style.getPropertyValue("--sec-lamp")),
        radius,
      };
      niches = cards.map((card) => {
        const r = card.getBoundingClientRect();
        // The stylesheet says where the object stands and how large it is.
        const own = getComputedStyle(card);
        const part = (name: string) => Number.parseFloat(own.getPropertyValue(name)) / 100;
        return {
          tool: card.dataset.tool as Tool,
          x: r.left - all_.left,
          y: r.top - all_.top,
          w: r.width,
          h: r.height,
          dx: (part("--x") - 0.5) * r.width,
          dy: (part("--y") - 0.5) * r.height,
          unit: part("--size") * Math.min(r.width, r.height * 1.25),
        };
      });
      lamp?.size(all_.width, all_.height, sharp);
      if (!held) rest();
      if (!lamp) Object.assign(bulb, goal);
      all = true;
      cancelAnimationFrame(raf);
      raf = 0;
      step(performance.now());
    };
    /** Without a hand the lamp hangs where it shows most; on a phone it stays in view. */
    const rest = () => {
      const r = box.getBoundingClientRect();
      if (r.height > innerHeight * 1.2) {
        goal.x = r.width * 0.5;
        goal.y = Math.max(120, Math.min(r.height - 120, innerHeight * 0.46 - r.top));
      } else {
        goal.x = r.width * 0.515;
        goal.y = r.height * 0.2;
      }
    };
    const point = (e: PointerEvent) => {
      if (e.pointerType === "touch" && e.type === "pointermove") return;
      const r = box.getBoundingClientRect();
      held = e.pointerType !== "touch";
      goal.x = e.clientX - r.left;
      goal.y = e.clientY - r.top;
      wake();
    };
    const leave = () => {
      held = false;
      rest();
      wake();
    };
    const scroll = () => {
      if (held || box.clientHeight <= innerHeight * 1.2) return;
      rest();
      const n = niches.find((q) => goal.y > q.y && goal.y < q.y + q.h && goal.x > q.x);
      if (n && n.tool !== met) nudge(n.tool, 1);
      met = n?.tool;
      wake();
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const card = e.currentTarget as HTMLElement;
      const r = card.getBoundingClientRect();
      nudge(card.dataset.tool as Tool, e.clientX < r.left + r.width / 2 ? 1 : -1);
    };
    const press = (e: Event) => {
      const card = e.currentTarget as HTMLElement;
      nudge(card.dataset.tool as Tool, 1);
    };
    const focus = (e: FocusEvent) => {
      const card = e.currentTarget as HTMLElement;
      if (!card.querySelector(":focus-visible")) return;
      const n = niches.find((q) => q.tool === card.dataset.tool);
      if (!n) return;
      goal.x = n.x + n.w / 2 + n.dx - n.unit * 1.4;
      goal.y = n.y + n.h / 2 + n.dy - n.unit * 1.2;
      nudge(n.tool, 1);
    };

    box.addEventListener("pointermove", point);
    box.addEventListener("pointerdown", point);
    box.addEventListener("pointerleave", leave);
    addEventListener("scroll", scroll, { passive: true });
    for (const card of cards) {
      card.addEventListener("pointerenter", enter);
      card.addEventListener("click", press);
      card.addEventListener("focusin", focus);
    }
    const fit = new ResizeObserver(measure);
    fit.observe(box);
    // The drawings stay until the first real picture is there, and come back if the card gives up.
    let gone = false;
    lightLamp(el).then(async (ready) => {
      if (!ready || gone) return;
      lamp = ready;
      measure();
      if (!(await ready.drawn()) || gone) return;
      el.dataset.on = "";
      box.dataset.live = "";
      wake();
    });
    const lost = () => {
      lamp = null;
      delete box.dataset.live;
    };
    el.addEventListener("webglcontextlost", lost);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
    });
    eye.observe(box);
    document.addEventListener("visibilitychange", wake);
    return () => {
      gone = true;
      el.removeEventListener("webglcontextlost", lost);
      cancelAnimationFrame(raf);
      box.removeEventListener("pointermove", point);
      box.removeEventListener("pointerdown", point);
      box.removeEventListener("pointerleave", leave);
      removeEventListener("scroll", scroll);
      for (const card of cards) {
        card.removeEventListener("pointerenter", enter);
        card.removeEventListener("click", press);
        card.removeEventListener("focusin", focus);
      }
      fit.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return (
    <div className={s.grid} ref={grid}>
      <canvas ref={canvas} />
      <header className={s.head}>
        <h1>How we work when nobody is looking</h1>
        <p>Six habits of a small studio. Bring a light.</p>
      </header>
      {habits.map((h) => (
        <article key={h.tool} className={s.tile} data-tool={h.tool}>
          <Still tool={h.tool} />
          <h2>
            <button type="button">{h.title}</button>
          </h2>
          <p>{h.text}</p>
        </article>
      ))}
    </div>
  );
}
