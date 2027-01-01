import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./dash-deals.module.css";
import type { Stage } from "./data";

type Held = { id: string; dx: number; dy: number; x: number; y: number; w: number };

/** Takes a row with mouse, pen or a held finger to anything that carries `data-to`. */
export function useDrag(
  drop: (id: string, to: Stage, from: DOMRect) => void,
  draw: (id: string) => ReactNode,
) {
  const [held, setHeld] = useState<Held | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);

  const take = (e: PointerEvent<HTMLElement>, id: string, at: Stage) => {
    if (e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    const begin = { x: e.clientX, y: e.clientY };
    const touch = e.pointerType === "touch";
    let now: Held | null = null;
    let target: Stage | null = null;
    let last = begin;
    moved.current = false;
    const lift = () => {
      moved.current = true;
      now = { id, dx: begin.x - r.left, dy: begin.y - r.top, x: last.x, y: last.y, w: r.width };
      setHeld(now);
    };
    const wait = touch ? window.setTimeout(lift, 320) : 0;
    const move = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      last = { x: ev.clientX, y: ev.clientY };
      if (!now) {
        if (Math.hypot(last.x - begin.x, last.y - begin.y) < 6) return;
        if (touch) return end();
        lift();
      }
      if (!now) return;
      now.x = last.x;
      now.y = last.y;
      if (card.current)
        card.current.style.transform = `translate(${now.x - now.dx}px, ${now.y - now.dy}px) rotate(1.5deg)`;
      const place = document.elementFromPoint(last.x, last.y)?.closest<HTMLElement>("[data-to]");
      const to = place?.dataset.to;
      target = to === undefined ? null : to === "won" || to === "lost" ? to : (Number(to) as Stage);
      setOver(target === at ? null : target);
    };
    const end = () => {
      clearTimeout(wait);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", release);
      removeEventListener("pointercancel", cancel);
      removeEventListener("keydown", key);
      removeEventListener("touchmove", hold);
    };
    const finish = (to: Stage | null) => {
      end();
      if (!now) return;
      const from = card.current?.getBoundingClientRect();
      setHeld(null);
      setOver(null);
      if (to !== null && to !== at && from) drop(id, to, from);
      // The click that follows must not choose the row.
      setTimeout(() => {
        moved.current = false;
      }, 50);
    };
    const release = () => finish(target);
    const cancel = () => finish(null);
    const key = (ev: KeyboardEvent) => ev.key === "Escape" && finish(null);
    const hold = (ev: TouchEvent) => now && ev.preventDefault();
    stop.current = end;
    addEventListener("pointermove", move);
    addEventListener("pointerup", release);
    addEventListener("pointercancel", cancel);
    addEventListener("keydown", key);
    addEventListener("touchmove", hold, { passive: false });
  };

  const ghost = held && (
    <div
      ref={card}
      className={s.held}
      aria-hidden="true"
      style={{
        width: held.w,
        transform: `translate(${held.x - held.dx}px, ${held.y - held.dy}px) rotate(1.5deg)`,
      }}
    >
      {draw(held.id)}
    </div>
  );
  return { take, ghost, over, held: held?.id ?? null, moved: () => moved.current };
}
