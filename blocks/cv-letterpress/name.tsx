"use client";

import { type PointerEvent, useEffect, useRef } from "react";
import s from "./cv-letterpress.module.css";

type Piece = { x: number; y: number; a: number; vx: number; vy: number; va: number };

/** The name in wood type. Push a letter and it moves, its neighbours give way, then all spring back into line. */
export function Name({ children }: { children: string }) {
  const host = useRef<HTMLSpanElement>(null);
  const hand = useRef({ at: -1, x: 0, y: 0, dx: 0, dy: 0 });
  const engine = useRef<{ wake: () => void; pieces: Piece[] } | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = [...el.querySelectorAll<HTMLElement>("[data-wood]")];
    const pieces: Piece[] = letters.map(() => ({ x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0 }));
    let frame = 0;
    let last = 0;
    const run = (now: number) => {
      frame = 0;
      const dt = Math.min(0.02, (now - last) / 1000 || 0.016);
      last = now;
      const h = hand.current;
      let busy = h.at >= 0;
      pieces.forEach((p, i) => {
        const [gx, gy, k, c] = i === h.at ? [h.dx, h.dy, 900, 46] : [0, 0, 260, 15];
        p.vx += ((gx - p.x) * k - p.vx * c) * dt;
        p.vy += ((gy - p.y) * k - p.vy * c) * dt;
        p.va += ((i === h.at ? h.dx * 0.03 : 0) - p.a) * 240 * dt - p.va * 13 * dt;
      });
      /* Pieces cannot stand in the same place: the one that is pushed pushes on. */
      const push = (from: number, dir: 1 | -1) => {
        for (let i = from; pieces[i + dir]; i += dir) {
          const over = (pieces[i].x - pieces[i + dir].x) * dir;
          if (over <= 0) break;
          pieces[i + dir].x += over * dir;
          pieces[i + dir].vx = pieces[i].vx * 0.7;
        }
      };
      if (h.at >= 0) {
        push(h.at, 1);
        push(h.at, -1);
      }
      pieces.forEach((p, i) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.a += p.va * dt;
        const still =
          Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.a) < 0.06 &&
          Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.va) < 1.5;
        if (!still) busy = true;
        letters[i].style.transform =
          still && !busy ? "" : `translate(${p.x}px, ${p.y}px) rotate(${p.a}deg)`;
      });
      if (busy) frame = requestAnimationFrame(run);
      else for (const l of letters) l.style.transform = "";
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(run);
    };
    engine.current = { wake, pieces };
    return () => {
      cancelAnimationFrame(frame);
      engine.current = null;
    };
  }, []);

  const down = (i: number) => (e: PointerEvent<HTMLElement>) => {
    if (!engine.current || e.button > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    hand.current = { at: i, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    e.currentTarget.dataset.held = "true";
    engine.current.wake();
  };
  const move = (i: number) => (e: PointerEvent<HTMLElement>) => {
    const h = hand.current;
    const g = engine.current;
    if (!g) return;
    if (h.at === i) {
      const wide = e.currentTarget.offsetWidth;
      const soft = (v: number, most: number) => most * Math.tanh(v / most);
      /* The row can only move as far as the frame lets it. */
      const room = (host.current?.offsetLeft ?? 40) * 0.9;
      h.dx = soft(e.clientX - h.x, room);
      h.dy = soft(e.clientY - h.y, wide * 0.7);
    } else if (h.at < 0 && e.pointerType === "mouse") {
      const p = g.pieces[i];
      p.vx += Math.max(-60, Math.min(60, e.movementX * 5));
      p.vy += Math.max(-60, Math.min(60, e.movementY * 5));
      p.va += Math.max(-12, Math.min(12, e.movementX * 0.6));
    } else return;
    g.wake();
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    hand.current.at = -1;
    delete e.currentTarget.dataset.held;
  };

  return (
    <h1 className={s.name}>
      <span className={s.hidden}>{children}</span>
      <span ref={host} className={s.woods} aria-hidden="true">
        {[...children].map((c, i) =>
          c === " " ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: the letters never change places
            <i key={i} />
          ) : (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: the letters never change places
              key={i}
              data-wood
              className={s.wood}
              onPointerDown={down(i > 4 ? i - 1 : i)}
              onPointerMove={move(i > 4 ? i - 1 : i)}
              onPointerUp={up}
              onPointerCancel={up}
            >
              {c}
            </span>
          ),
        )}
      </span>
    </h1>
  );
}
