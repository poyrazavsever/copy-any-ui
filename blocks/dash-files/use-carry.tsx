import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./dash-files.module.css";

type Ghost = { x: number; y: number; scale: number; turn: number };
type Carry = { ids: string[]; from: Ghost[] };
/** The size of a thing in the pile under the pointer. */
const WIDE = 104;
const TURNS = [-5, 4, -1, 8];
const SHOWN = TURNS.length;

const centre = (el: Element | null): Ghost | null => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, scale: r.width / WIDE, turn: 0 };
};

/**
 * Dragging with mouse, pen or finger (hold first).
 * Things carry `data-item`, their picture `data-face`, places to drop `data-drop`.
 */
export function useCarry({
  pick,
  allowed,
  drop,
  draw,
}: {
  /** What comes along when this one is taken. */
  pick: (id: string) => string[];
  allowed: (ids: string[], to: string) => boolean;
  drop: (ids: string[], to: string) => void;
  draw: (id: string) => ReactNode;
}) {
  const [carry, setCarry] = useState<Carry | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const end = useRef<{ to: string | null; at: Ghost | null; time: number } | null>(null);
  const ghosts = useRef<(HTMLSpanElement | null)[]>([]);
  const busy = useRef(false);
  const call = useRef({ allowed, drop });
  useEffect(() => {
    call.current = { allowed, drop };
  });

  // The pile follows the pointer; each thing a little later than the one above it.
  useEffect(() => {
    if (!carry) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = carry.from.map((g) => ({ ...g }));
    let frame = 0;
    let last = performance.now();
    const step = (time: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (time - last) / 1000));
      last = time;
      const finish = end.current;
      now.forEach((g, i) => {
        const goal: Ghost = finish
          ? (finish.at ?? carry.from[i])
          : {
              x: pointer.current.x + 26 + i * 5,
              y: pointer.current.y + 20 + i * 4,
              scale: 1,
              turn: TURNS[i],
            };
        const pull = still ? 1 : 1 - Math.exp(-dt * (finish ? 17 : 20 - i * 3));
        for (const k of ["x", "y", "scale", "turn"] as const) g[k] += (goal[k] - g[k]) * pull;
        const el = ghosts.current[i];
        if (el) {
          el.style.transform = `translate(${g.x}px, ${g.y}px) translate(-50%, -50%) rotate(${g.turn}deg) scale(${g.scale})`;
          if (finish?.at) el.style.opacity = `${Math.min(1, Math.max(0, (g.scale - 0.3) * 3))}`;
        }
      });
      if (finish && (still || time - finish.time > (finish.at ? 260 : 340))) {
        end.current = null;
        setOver(null);
        setCarry(null);
        if (finish.to !== null) call.current.drop(carry.ids, finish.to);
        return;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [carry]);

  const take = (e: PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0 || end.current) return;
    const begin = { x: e.clientX, y: e.clientY };
    const touch = e.pointerType === "touch";
    const scope = e.currentTarget.closest("main");
    let ids: string[] | null = null;
    let target: string | null = null;
    pointer.current = begin;
    busy.current = false;

    const lift = () => {
      const taken = pick(id);
      ids = taken;
      busy.current = true;
      const top = [id, ...taken.filter((t) => t !== id)];
      const from = top.slice(0, SHOWN).map(
        (t) =>
          centre(scope?.querySelector(`[data-item="${CSS.escape(t)}"] [data-face]`) ?? null) ?? {
            ...begin,
            scale: 1,
            turn: 0,
          },
      );
      setCarry({ ids: top, from });
    };
    const wait = touch ? window.setTimeout(lift, 320) : 0;

    const move = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      pointer.current = { x: ev.clientX, y: ev.clientY };
      const far = Math.hypot(ev.clientX - begin.x, ev.clientY - begin.y) > 6;
      if (!ids) {
        if (!far) return;
        if (touch) return stop();
        lift();
      }
      const place = document
        .elementFromPoint(ev.clientX, ev.clientY)
        ?.closest<HTMLElement>("[data-drop]")?.dataset.drop;
      target = ids && place !== undefined && call.current.allowed(ids, place) ? place : null;
      setOver(target);
    };
    const stop = () => {
      clearTimeout(wait);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", release);
      removeEventListener("pointercancel", cancel);
      removeEventListener("keydown", onKey);
      removeEventListener("touchmove", hold);
    };
    const finish = (to: string | null) => {
      stop();
      if (!ids) return;
      const mouth = to === null ? null : scope?.querySelector(`[data-drop="${CSS.escape(to)}"]`);
      const at = centre(mouth?.querySelector("[data-face]") ?? mouth ?? null);
      end.current = { to, at: at && { ...at, scale: 0.28 }, time: performance.now() };
      // The click that follows a drag must not open or pick anything.
      setTimeout(() => {
        busy.current = false;
      }, 50);
    };
    const release = () => finish(target);
    const cancel = () => finish(null);
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && finish(null);
    const hold = (ev: TouchEvent) => ids && ev.preventDefault();
    addEventListener("pointermove", move);
    addEventListener("pointerup", release);
    addEventListener("pointercancel", cancel);
    addEventListener("keydown", onKey);
    addEventListener("touchmove", hold, { passive: false });
  };

  const pile = carry && (
    <div className={s.pile} aria-hidden="true">
      {carry.ids.slice(0, SHOWN).map((id, i) => (
        <span
          key={id}
          ref={(el) => {
            ghosts.current[i] = el;
          }}
          style={{ zIndex: SHOWN - i, opacity: 1 }}
        >
          {draw(id)}
          {i === 0 && carry.ids.length > 1 && <b>{carry.ids.length}</b>}
        </span>
      ))}
    </div>
  );

  return { take, pile, over, carried: carry?.ids ?? [], dragged: () => busy.current };
}
