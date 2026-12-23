"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./before-after.module.css";
import { createWorlds } from "./worlds";

export interface Row {
  them: string;
  us: string;
}

interface VersusProps {
  them: string;
  us: string;
  rows: Row[];
  children: ReactNode;
}

const MIN = 24;
const MAX = 76;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The entrance, in seconds: roll in, almost touch, get pushed back apart.
const ROLL = 1.25;
const BACK = 0.95;

export function Versus({ them, us, rows, children }: VersusProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const arena = useRef<HTMLDivElement>(null);
  const goal = useRef(50);
  const grab = useRef<{ x: number; from: number } | null>(null);
  const kick = useRef(() => {});
  const [split, setSplit] = useState(50);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const ar = arena.current;
    if (!el || !cv || !ar) return;
    const worlds = createWorlds(cv);
    const calm = still();
    let raf = 0;
    let last = 0;
    let time = 0;
    let at = 50;
    let speed = 0;
    let w = 1;
    let cy = 0;
    let radius = 1;
    let gap = 100;

    const measure = () => {
      w = el.clientWidth;
      radius = Math.min(ar.offsetHeight / 2, w * 0.27);
      cy = ar.offsetTop + ar.offsetHeight / 2;
      gap = w < 720 ? 78 : 152;
      el.style.setProperty("--cy", `${cy}px`);
      worlds?.resize();
    };

    const draw = () => {
      let extra = 0;
      let flare = Math.min(0.5, Math.abs(speed) * 0.004);
      if (!calm && time < ROLL + BACK) {
        const near = -(gap / 2 - 9);
        if (time < ROLL) {
          const t = time / ROLL;
          extra = near + (w * 0.5 + radius - near) * (1 - t) ** 2.1;
          flare += Math.max(0, (t - 0.8) / 0.2) ** 2;
        } else {
          const t = (time - ROLL) / BACK;
          extra = near * (1 - t) ** 3;
          flare += (1 - t) ** 2.4;
        }
      }
      const seam = (at / 100) * w;
      const reach = gap / 2 + radius + extra;
      const mid = w / 2;
      const warmX = seam - reach;
      const coolX = seam + reach;
      worlds?.draw({
        seam,
        radius,
        cy,
        warmX,
        coolX,
        // Rolling without slipping: the turn is the distance travelled over the radius.
        warmTurn: (warmX - mid) / radius,
        coolTurn: (coolX - mid) / radius,
        flare,
        time: calm ? 3 : time,
      });
      el.style.setProperty("--split", `${at.toFixed(3)}%`);
      const lit = (share: number) => Math.min(1, 0.35 + Math.max(0, share - 20) * 0.03);
      el.style.setProperty("--them", lit(at).toFixed(3));
      el.style.setProperty("--us", lit(100 - at).toFixed(3));
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const gone = (now - last) / 1000;
      // Once everything is at rest only the spark flickers, and twelve frames a second are enough.
      const resting =
        time > ROLL + BACK && Math.abs(goal.current - at) < 0.01 && Math.abs(speed) < 0.05;
      if (resting && gone < 0.08) return;
      last = now;
      time += Math.min(1, gone);
      // A slightly loose spring: the planets have weight. Small steps keep it stable on slow frames.
      for (let left = Math.min(0.25, gone); left > 0; left -= 0.012) {
        const dt = Math.min(0.012, left);
        speed += ((goal.current - at) * 120 - speed * 17) * dt;
        at += speed * dt;
      }
      draw();
    };

    measure();
    const jump = () => {
      if (!calm) return;
      at = goal.current;
      draw();
    };
    kick.current = jump;
    jump();
    const size = new ResizeObserver(() => {
      measure();
      draw();
    });
    size.observe(el);
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e?.isIntersecting && !calm) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    seen.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
    };
  }, []);

  const move = (v: number) => {
    goal.current = clamp(v);
    setSplit(Math.round(goal.current));
    kick.current();
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    grab.current = { x: e.clientX, from: goal.current };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!grab.current) return;
    move(grab.current.from + ((e.clientX - grab.current.x) / e.currentTarget.clientWidth) * 100);
  };
  const onUp = () => {
    grab.current = null;
  };

  const onKey = (e: KeyboardEvent) => {
    const to = {
      ArrowLeft: split - 4,
      ArrowDown: split - 4,
      ArrowRight: split + 4,
      ArrowUp: split + 4,
      Home: MIN,
      End: MAX,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    move(to);
  };

  return (
    <div
      ref={root}
      className={s.stage}
      style={{ "--split": "50%", "--them": 1, "--us": 1 } as CSSProperties}
    >
      <canvas ref={canvas} className={s.canvas} />
      <div className={s.copy}>{children}</div>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: a larger drag area for the slider inside it */}
      <div
        ref={arena}
        className={s.arena}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDoubleClick={() => move(50)}
      >
        <div
          className={s.handle}
          role="slider"
          tabIndex={0}
          aria-label={`Divider between ${them} and ${us}`}
          aria-orientation="horizontal"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={split}
          aria-valuetext={`${them} ${split} percent, ${us} ${100 - split} percent`}
          onKeyDown={onKey}
        >
          <ChevronLeft aria-hidden="true" />
          <span>vs</span>
          <ChevronRight aria-hidden="true" />
        </div>
      </div>
      <table className={s.table}>
        <colgroup>
          <col className={s.themCol} />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">{them}</th>
            <th scope="col">{us}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.them}>
              <td>{r.them}</td>
              <td>{r.us}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
