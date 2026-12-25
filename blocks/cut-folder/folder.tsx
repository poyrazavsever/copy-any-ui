"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import s from "./cut-folder.module.css";
import { back, front, TALL, WIDE } from "./shape";
import { works } from "./works";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const k = clamp(t);
  return k * k * (3 - 2 * k);
};
/** How far the eye is from the folder, and how far a sheet comes forward to be looked at. */
const EYE = 1900;
const NEAR = 460;

/** A value on a spring. */
class Spring {
  at: number;
  goal: number;
  speed = 0;
  constructor(
    start: number,
    private pull: number,
    private drag: number,
    private fine = 0.0006,
  ) {
    this.at = this.goal = start;
  }
  step(dt: number, still: boolean) {
    if (still) {
      this.at = this.goal;
      return false;
    }
    for (let n = 0; n < 2; n++) {
      this.speed += ((this.goal - this.at) * this.pull - this.speed * this.drag) * (dt / 2);
      this.at += this.speed * (dt / 2);
    }
    if (Math.abs(this.goal - this.at) < this.fine && Math.abs(this.speed) < this.fine * 8) {
      this.at = this.goal;
      this.speed = 0;
      return false;
    }
    return true;
  }
}

/** One side of the folder: tinted plastic, the ribs pressed into it, and the light inside. */
function Board({ side, tall }: { side: "back" | "front"; tall?: boolean }) {
  const size = tall ? TALL : WIDE;
  const id = `folder-${side}-${tall ? "tall" : "wide"}`;
  const d = side === "back" ? back(size) : front(size);
  const ribs = Array.from({ length: 65 }, (_, i) => `M${16 + i * 12} 0V${size.h}`).join("");
  const lamp = { "data-lamp": "", gradientUnits: "userSpaceOnUse", cx: 96, cy: -10 } as const;
  return (
    <svg
      className={s.board}
      data-side={side}
      data-tall={tall ? "" : undefined}
      viewBox={`0 0 ${size.w} ${size.h}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-board`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={s.high} />
          <stop offset="1" className={s.low} />
        </linearGradient>
        <radialGradient id={`${id}-sheen`} {...lamp} r="520">
          <stop offset="0" className={s.glow} stopOpacity="0.95" />
          <stop offset="0.4" className={s.glow} stopOpacity="0.4" />
          <stop offset="1" className={s.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-ribs`} {...lamp} r="460">
          <stop offset="0" className={s.lamp} stopOpacity="0.6" />
          <stop offset="0.5" className={s.lamp} stopOpacity="0.16" />
          <stop offset="1" className={s.lamp} stopOpacity="0.05" />
        </radialGradient>
        <radialGradient id={`${id}-edge`} {...lamp} r="560">
          <stop offset="0" className={s.lamp} />
          <stop offset="0.35" className={s.lamp} stopOpacity="0.75" />
          <stop offset="1" className={s.lamp} stopOpacity="0.28" />
        </radialGradient>
        <radialGradient id={`${id}-rim`} {...lamp} r="420">
          <stop offset="0" className={s.lamp} stopOpacity="0.6" />
          <stop offset="1" className={s.lamp} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-cut`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={`url(#${id}-board)`} />
      <path d={d} fill={`url(#${id}-sheen)`} />
      <g clipPath={`url(#${id}-cut)`} fill="none">
        <path d={ribs} className={s.groove} strokeWidth="2" transform="translate(2 0)" />
        <path d={ribs} stroke={`url(#${id}-ribs)`} strokeWidth="1.6" />
        {side === "front" && (
          <path
            data-band=""
            className={s.band}
            d={`M40 0h210l-${size.h * 0.52} ${size.h}h-210ZM276 0h34l-${size.h * 0.52} ${size.h}h-34Z`}
          />
        )}
        <path d={d} stroke={`url(#${id}-rim)`} strokeWidth="18" />
        <path d={d} stroke={`url(#${id}-edge)`} strokeWidth="4" />
      </g>
    </svg>
  );
}

export function Folder({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const rear = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLButtonElement>(null);
  const sheets = useRef<(HTMLButtonElement | null)[]>([]);
  const act = useRef({ open: (_: boolean) => {}, look: (_: number | null) => {} });
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<number | null>(null);

  useEffect(() => {
    const [el, all, face, rest, cover] = [
      root.current,
      world.current,
      flap.current,
      rear.current,
      lid.current,
    ];
    const papers = sheets.current.filter((p) => p !== null);
    if (!el || !all || !face || !rest || !cover) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lamps = [...el.querySelectorAll("[data-lamp]")];
    const bands = [...el.querySelectorAll("[data-band]")];

    const swing = new Spring(0, 95, 14);
    const yaw = new Spring(0, 60, 13);
    const pitch = new Spring(0, 60, 13);
    const lamp = { x: new Spring(0.1, 50, 13), y: new Spring(-0.05, 50, 13) };
    // Every sheet follows the folder on a spring of its own, the middle one first.
    const slips = papers.map((_, i) => {
      const off = Math.abs(i - 2);
      return {
        out: new Spring(0, 80 - off * 16, 12.5 - off * 1.1),
        over: new Spring(0, 160, 20),
        look: new Spring(0, 74, 15),
        x: new Spring(0, 190, 24, 0.05),
        y: new Spring(0, 190, 24, 0.05),
      };
    });
    let isOpen = false;
    let looking: number | null = null;
    let near = 0;
    let unit = 1;
    let box = { w: 1, h: 1, x: 0, y: 0, tall: 540, mid: 0 };
    let [frame, last, visible] = [0, 0, true];
    let sweep = still ? 1 : 0;
    let pull: { what: number | "lid"; x: number; y: number; from: number; moved: boolean } | null =
      null;

    const show = () => {
      const o = swing.at;
      const most = Math.max(...slips.map((p) => clamp(p.look.at)));
      // It sinks to make room for the sheets, and leaves the room while one of them is looked at.
      const low = o * 0.2 * box.tall;
      const sink = mix(low, Math.max(low, box.h - box.y + 30 * unit), smooth(most));
      const lean = 1 - most;
      all.style.transform = `translateY(${sink}px) rotateX(${pitch.at * lean}deg) rotateY(${yaw.at * lean}deg)`;
      face.style.transform = `translateZ(${34 * unit}px) rotateX(${-o * 37}deg)`;
      rest.style.transform = `rotateX(${o * 5}deg)`;
      papers.forEach((paper, i) => {
        const p = slips[i];
        const k = i - 2;
        const [t, v] = [p.out.at, p.look.at];
        const h = p.over.at * clamp(t);
        const slim = box.w < 700 ? 0.86 : 1;
        // In the folder, fanned out, and held up to look at.
        const fan = {
          x: mix(k * 13, k * 146 * slim, t) * unit,
          y: mix(-k * 5 + Math.abs(k) * 4, -(292 - k * k * 24) - h * 34, t) * unit,
          turn: mix(k * 0.5, k * 7.2 * (1 - h * 0.35), t),
        };
        const size = 400 * unit;
        const zoom = EYE / (EYE - NEAR);
        const room = Math.min(box.h - (box.w < 700 ? 270 : 230), (box.w - 56) / 0.75, 900);
        const full = {
          y: box.h * 0.5 - (box.w < 700 ? 40 : 14) - box.mid - sink,
          scale: room / size / zoom,
        };
        const held = smooth(v);
        const rise = Math.sin(clamp(v) * Math.PI) * (1 - held) * -60 * unit;
        const x = mix(fan.x, 0, v) + p.x.at;
        const y = mix(fan.y, full.y, v) + p.y.at + rise;
        const z = (6 + i * 5) * unit + smooth((v - 0.25) / 0.75) * NEAR;
        paper.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotate(${mix(fan.turn, 0, v)}deg) scale(${mix(1 + h * 0.02, full.scale, v)})`;
        paper.style.setProperty(
          "--dim",
          `${clamp((1 - clamp(t)) * 0.34 + (most - clamp(v)) * 0.62)}`,
        );
      });
      for (const b of bands)
        b.setAttribute("transform", `translate(${(lamp.x.at * 620).toFixed(1)} 0)`);
      // The lamp in units of the drawing.
      const [lx, ly] = [lamp.x.at * 800, lamp.y.at * (box.tall / unit)];
      for (const g of lamps) {
        g.setAttribute("cx", lx.toFixed(1));
        g.setAttribute("cy", ly.toFixed(1));
      }
      el.style.setProperty("--lx", `${(box.x + lx * unit).toFixed(1)}px`);
      el.style.setProperty("--ly", `${(box.y + ly * unit + sink).toFixed(1)}px`);
      // Light that went through the plastic falls on the wall, away from the lamp.
      el.style.setProperty("--cx", `${((0.5 - lamp.x.at) * 150 * unit).toFixed(1)}px`);
      el.style.setProperty("--cy", `${((0.5 - lamp.y.at) * 90 * unit + sink).toFixed(1)}px`);
      el.style.setProperty("--dark", `${clamp(most)}`);
    };

    const step = (now: number) => {
      const dt = Math.min(0.033, (now - (last || now - 16)) / 1000);
      last = now;
      let busy = pull !== null;
      if (sweep < 1) {
        // Once, at the start, somebody walks past with a light.
        sweep = Math.min(1, sweep + dt / 2.1);
        const t = smooth(sweep);
        lamp.x.goal = mix(1.15, 0.12, t);
        lamp.y.goal = mix(0.25, -0.02, t) - Math.sin(t * Math.PI) * 0.16;
        busy = true;
      }
      if (pull?.what !== "lid") swing.goal = isOpen ? 1 : near * 0.13;
      const moving = [swing, yaw, pitch, lamp.x, lamp.y].map((k) => k.step(dt, still));
      slips.forEach((p, i) => {
        // The others slip back inside while one is held up.
        p.out.goal = looking === null || looking === i ? clamp(swing.goal, 0, 1.05) : 0;
        p.look.goal = looking === i ? 1 : 0;
        for (const k of [p.out, p.over, p.look, p.x, p.y]) moving.push(k.step(dt, still));
      });
      show();
      busy ||= moving.some(Boolean);
      frame = busy && visible && !document.hidden ? requestAnimationFrame(step) : 0;
      if (!frame) last = 0;
    };
    const wake = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(step);
    };
    const measure = () => {
      const w = all.offsetWidth;
      unit = w / 800;
      box = {
        w: el.clientWidth,
        h: el.clientHeight,
        x: all.offsetLeft,
        y: all.offsetTop,
        tall: all.offsetHeight,
        // The sheets hang in the middle of a box that starts below the front edge.
        mid: all.offsetTop + (papers[0]?.offsetTop ?? 0) + 200 * unit,
      };
      if (!frame) show();
    };

    act.current = {
      open: (next) => {
        isOpen = next;
        if (!next) looking = null;
        setOpen(next);
        if (!next) setSeen(null);
        wake();
      },
      look: (i) => {
        looking = i;
        if (i !== null) {
          isOpen = true;
          setOpen(true);
        }
        setSeen(i);
        wake();
      },
    };

    const which = (e: PointerEvent) => papers.indexOf(e.currentTarget as HTMLButtonElement);
    const down = (e: PointerEvent) => {
      if (e.button) return;
      const i = which(e);
      const what = i < 0 ? "lid" : i;
      if (what === "lid" && looking !== null) return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      pull = { what, x: e.clientX, y: e.clientY, from: swing.goal, moved: false };
    };
    const move = (e: PointerEvent) => {
      const home = el.getBoundingClientRect();
      const [x, y] = [e.clientX - home.left, e.clientY - home.top];
      sweep = 1;
      lamp.x.goal = clamp((x - box.x) / (800 * unit), -0.25, 1.25);
      lamp.y.goal = clamp((y - box.y) / box.tall, -0.35, 1.1);
      if (!still && e.pointerType === "mouse") {
        yaw.goal = clamp(x / box.w - 0.5, -0.5, 0.5) * 17;
        pitch.goal = clamp(0.5 - y / box.h, -0.5, 0.5) * 9;
        const inside =
          Math.abs(x - box.w / 2) < 430 * unit && y > box.y - 20 && y < box.y + box.tall;
        // The closer to the upper edge, the further it gives.
        near = inside ? 1 - 0.65 * clamp((y - box.y) / box.tall) : 0;
      }
      if (pull) {
        const [dx, dy] = [e.clientX - pull.x, e.clientY - pull.y];
        if (Math.hypot(dx, dy) > 6) pull.moved = true;
        if (pull.moved && pull.what === "lid")
          swing.goal = clamp(pull.from + dy / (210 * unit), -0.03, 1.08);
        else if (pull.moved && typeof pull.what === "number") {
          slips[pull.what].x.goal = dx;
          slips[pull.what].y.goal = dy;
        }
      }
      wake();
    };
    const up = (e: PointerEvent) => {
      if (!pull) return;
      const { what, moved, from } = pull;
      const dy = e.clientY - pull.y;
      pull = null;
      if (what === "lid") {
        if (moved) act.current.open(from > 0.5 ? swing.goal > 0.72 : swing.goal > 0.3);
      } else {
        slips[what].x.goal = slips[what].y.goal = 0;
        if (moved && e.type === "pointerup") {
          if (looking === what && dy > 50) act.current.look(null);
          else if (looking !== what && dy < -36) act.current.look(what);
        }
      }
      // The click that follows a drag is not a click.
      if (moved) {
        const swallow = (c: Event) => {
          c.preventDefault();
          c.stopImmediatePropagation();
        };
        addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => removeEventListener("click", swallow, { capture: true }), 60);
      }
      wake();
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") slips[which(e)].over.goal = 1;
      wake();
    };
    const leave = (e: PointerEvent) => {
      slips[which(e)].over.goal = 0;
      wake();
    };
    const out = () => {
      yaw.goal = pitch.goal = near = 0;
      wake();
    };

    measure();
    show();
    el.dataset.live = "";
    wake();
    const fit = new ResizeObserver(measure);
    fit.observe(el);
    const eye = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    eye.observe(el);
    const grips = [cover, ...papers];
    for (const g of grips) {
      g.addEventListener("pointerdown", down);
      g.addEventListener("pointerup", up);
      g.addEventListener("pointercancel", up);
    }
    for (const p of papers) {
      p.addEventListener("pointerenter", enter);
      p.addEventListener("pointerleave", leave);
    }
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", out);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(frame);
      fit.disconnect();
      eye.disconnect();
      for (const g of grips) {
        g.removeEventListener("pointerdown", down);
        g.removeEventListener("pointerup", up);
        g.removeEventListener("pointercancel", up);
      }
      for (const p of papers) {
        p.removeEventListener("pointerenter", enter);
        p.removeEventListener("pointerleave", leave);
      }
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", out);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  const turn = (by: number) => {
    const next = ((seen ?? 0) + by + works.length) % works.length;
    act.current.look(next);
  };
  const work = seen === null ? null : works[seen];

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape puts things back from anywhere
    <section
      className={s.hero}
      ref={root}
      data-open={open ? "" : undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (seen !== null) {
            sheets.current[seen]?.focus();
            act.current.look(null);
          } else act.current.open(false);
        }
        if (seen !== null && e.key === "ArrowLeft") turn(-1);
        if (seen !== null && e.key === "ArrowRight") turn(1);
      }}
    >
      <div className={s.lit} aria-hidden="true" />
      <div className={s.cast} aria-hidden="true" />
      <div className={s.floor} aria-hidden="true" />
      <div className={s.space}>
        <div className={s.world} ref={world}>
          <div className={s.back} ref={rear}>
            <Board side="back" />
            <Board side="back" tall />
          </div>
          {works.map((w, i) => (
            <button
              key={w.id}
              ref={(b) => {
                sheets.current[i] = b;
              }}
              type="button"
              className={s.sheet}
              aria-label={`${w.name}. ${w.note}`}
              aria-pressed={seen === i}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible")) act.current.open(true);
              }}
              onClick={() =>
                open ? act.current.look(seen === i ? null : i) : act.current.open(true)
              }
            >
              <svg viewBox="0 0 300 400" aria-hidden="true">
                <w.art />
              </svg>
            </button>
          ))}
          <div className={s.front} ref={flap}>
            <Board side="front" />
            <Board side="front" tall />
            <h1>Oda Kessel</h1>
            <p>
              <span>Art direction</span>
              <span>Rotterdam</span>
            </p>
            <button
              ref={lid}
              type="button"
              aria-expanded={open}
              aria-label={open ? "Close the folder" : "Open the folder"}
              onClick={() => (seen === null ? act.current.open(!open) : act.current.look(null))}
            />
          </div>
        </div>
      </div>
      {children}
      <div className={s.caption} data-on={work ? "" : undefined} inert={!work}>
        <button type="button" aria-label="Sheet before" onClick={() => turn(-1)}>
          <ArrowLeft size={20} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <p aria-live="polite">
          <b>{work?.name}</b>
          {work?.note}
        </p>
        <button type="button" aria-label="Next sheet" onClick={() => turn(1)}>
          <ArrowRight size={20} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Put it back" onClick={() => act.current.look(null)}>
          <X size={20} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
