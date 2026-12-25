"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./box-stack.module.css";
import { startPile } from "./engine";
import { Mark, type MarkName } from "./marks";

export type Month = { name: string; mark: MarkName; value: string; text: string };

export function Pile({ months }: { months: Month[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);
  const els = useRef<(HTMLButtonElement | null)[]>([]);
  const pile = useRef<ReturnType<typeof startPile>>(null);
  const press = useRef({ x: 0, y: 0, moved: false, held: false });
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  /** The box in front stays above the others until it is back on the pile. */
  const [front, setFront] = useState<number | null>(null);

  useEffect(() => {
    const boxes = els.current.filter((el) => el !== null);
    if (!stage.current || !dust.current || !words.current || !ground.current) return;
    const p = startPile(stage.current, boxes, dust.current, words.current, ground.current);
    pile.current = p;
    p.begin();
    setReady(true);
    // A vertical swipe scrolls the page, unless a box is already in the hand.
    const el = stage.current;
    const keep = (e: TouchEvent) => {
      if (press.current.held && e.cancelable) e.preventDefault();
    };
    el.addEventListener("touchmove", keep, { passive: false });
    return () => {
      el.removeEventListener("touchmove", keep);
      clearTimeout(rest.current);
      clearTimeout(wait.current);
      p.stop();
    };
  }, []);

  const close = (i: number) => {
    setOpen(null);
    clearTimeout(wait.current);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Paper in and flaps shut first, then the box goes back.
    wait.current = setTimeout(() => pile.current?.close(i), calm ? 0 : 260);
  };
  const toggle = (i: number) => {
    if (open === i) return close(i);
    clearTimeout(wait.current);
    if (open !== null) pile.current?.close(open);
    else if (front !== null && front !== i) pile.current?.close(front);
    setFront(i);
    setOpen(i);
    pile.current?.open(i);
  };
  const tidy = () => {
    clearTimeout(wait.current);
    setOpen(null);
    pile.current?.tidy();
  };

  const drop = () => {
    clearTimeout(rest.current);
    press.current.held = false;
    pile.current?.release();
  };

  const at = (e: PointerEvent) => {
    const r = stage.current?.getBoundingClientRect();
    return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) };
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a shortcut; the open box itself is a button that closes.
    <div
      className={s.stage}
      ref={stage}
      onPointerDown={(e) => {
        if (open !== null && !(e.target as Element).closest("button")) close(open);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open !== null) close(open);
      }}
    >
      <div className={s.ground} ref={ground} />
      <canvas ref={dust} className={s.dust} />
      <div className={s.words} ref={words}>
        <h1 className={s.title}>
          Our year
          <br />
          in twelve boxes
        </h1>
        <p className={s.intro}>
          Wick &amp; Daughter makes reading lamps in an old bakery in Porto. Open a month, or throw
          it about.
        </p>
        <button type="button" className={s.tidy} onClick={tidy}>
          Tidy up
        </button>
      </div>

      <ol className={s.boxes} data-ready={ready || undefined}>
        {months.map((m, i) => (
          <li key={m.name}>
            <button
              type="button"
              ref={(el) => {
                els.current[i] = el;
              }}
              className={s.box}
              data-open={open === i || undefined}
              data-front={front === i || undefined}
              data-last={i === months.length - 1 || undefined}
              aria-expanded={open === i}
              aria-label={`${m.name}${open === i ? `: ${m.value} ${m.text}` : ""}`}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                press.current = { x: e.clientX, y: e.clientY, moved: false, held: false };
                if (open === i) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                const p = at(e);
                const lift = () => {
                  press.current.held = true;
                  pile.current?.grab(i, p.x, p.y);
                };
                // A finger has to rest for a moment, or start sideways (below).
                if (e.pointerType === "touch") rest.current = setTimeout(lift, 180);
                else lift();
              }}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                const dx = e.clientX - press.current.x;
                const dy = e.clientY - press.current.y;
                if (Math.hypot(dx, dy) > 6) press.current.moved = true;
                if (!press.current.moved) return;
                const p = at(e);
                if (!press.current.held) {
                  clearTimeout(rest.current);
                  if (Math.abs(dx) <= Math.abs(dy)) return;
                  press.current.held = true;
                  pile.current?.grab(i, p.x, p.y);
                }
                pile.current?.pull(p.x, p.y);
              }}
              onPointerUp={drop}
              onPointerCancel={drop}
              onClick={(e) => {
                // A throw ends in a click too; only a still press opens. Keys have no press.
                if (e.detail !== 0 && press.current.moved) return;
                toggle(i);
              }}
            >
              <span className={s.slot} aria-hidden="true">
                <span className={s.slip}>
                  <b>{m.value}</b>
                  <span>{m.text}</span>
                </span>
              </span>
              <span className={s.face} aria-hidden="true">
                <span className={s.mark}>
                  <Mark name={m.mark} />
                </span>
                <span className={s.month}>{m.name.slice(0, 3)}</span>
              </span>
              <span className={s.flap} aria-hidden="true" />
              <span className={s.flap} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
      <p className={s.quiet} aria-live="polite">
        {open !== null && `${months[open].value} ${months[open].text}`}
      </p>
    </div>
  );
}
