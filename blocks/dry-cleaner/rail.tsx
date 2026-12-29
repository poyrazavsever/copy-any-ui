"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type CSSProperties, type PointerEvent, useCallback, useEffect, useRef } from "react";
import s from "./dry-cleaner.module.css";
import { DRAWINGS, Garment } from "./garments";
import { DAYS, PIECES, pounds } from "./goods";
import { useTicket } from "./ticket-context";

/** Each hanger feels the rail this many frames of 1/120 s after its neighbour. */
const LAG = 5;
const STEP = 1 / 120;
const HISTORY = 128;
const DAMPING = 0.17;
const PULL = 0.0013;
const MAX_LEAN = 0.34;
/** How quickly a pushed rail runs out: a full rail is heavy, so not very. */
const FRICTION = 2.5;

type Motion = {
  frame: number;
  last: number;
  spare: number;
  /** Rail position and speed while we move it ourselves; touch and wheel use native scrolling. */
  seen: number;
  speed: number;
  coast: number;
  drag: { id: number; startX: number; from: number; target: number; at: number } | null;
  /** Past accelerations, so the push travels down the rail. */
  pushes: Float32Array;
  head: number;
  lean: Float32Array;
  turn: Float32Array;
};

export function Rail() {
  const { counts, change, pieces, total, ready } = useTicket();
  const track = useRef<HTMLDivElement>(null);
  const hangers = useRef<(HTMLSpanElement | null)[]>([]);
  const motion = useRef<Motion | null>(null);
  const dragged = useRef(false);

  const wake = useCallback(() => {
    const m = motion.current;
    const el = track.current;
    if (!m || !el || m.frame || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - m.last) / 1000));
      m.last = now;

      if (m.drag) {
        // The rail trails the hand a little, and that is what makes it feel loaded.
        m.drag.at += (m.drag.target - m.drag.at) * (1 - Math.exp(-dt * 16));
        el.scrollLeft = m.drag.at;
        m.coast = m.speed;
      } else if (Math.abs(m.coast) > 8) {
        const before = el.scrollLeft;
        el.scrollLeft = before + m.coast * dt;
        m.coast *= Math.exp(-dt * FRICTION);
        const end = el.scrollWidth - el.clientWidth;
        if ((m.coast < 0 && el.scrollLeft <= 0) || (m.coast > 0 && el.scrollLeft >= end - 1))
          m.coast = 0;
      } else m.coast = 0;

      const raw = Math.max(-2600, Math.min(2600, (el.scrollLeft - m.seen) / dt));
      m.seen = el.scrollLeft;
      const speed = m.speed + (raw - m.speed) * (1 - Math.exp(-dt * 26));
      const push = -(speed - m.speed) / dt;
      m.speed = speed;

      const left = el.scrollLeft;
      const first = hangers.current.findIndex(
        (hanger) => (hanger?.parentElement?.offsetLeft ?? 0) + (hanger?.offsetWidth ?? 0) > left,
      );

      let restless = Math.abs(speed) > 4 || m.coast !== 0 || m.drag !== null;
      m.spare += dt;
      while (m.spare >= STEP) {
        m.spare -= STEP;
        m.head = (m.head + 1) % HISTORY;
        m.pushes[m.head] = push;
        for (let i = 0; i < PIECES.length; i += 1) {
          const pace = DRAWINGS[PIECES[i].id].pace;
          const wait = Math.min(HISTORY - 1, Math.max(0, i - first) * LAG);
          const felt = m.pushes[(m.head - wait + HISTORY) % HISTORY];
          m.turn[i] +=
            (felt * PULL - pace * pace * m.lean[i] - 2 * DAMPING * pace * m.turn[i]) * STEP;
          m.lean[i] += m.turn[i] * STEP;
          if (Math.abs(m.lean[i]) > MAX_LEAN) {
            m.lean[i] = Math.sign(m.lean[i]) * MAX_LEAN;
            m.turn[i] *= 0.4;
          }
        }
      }
      for (let i = 0; i < PIECES.length; i += 1) {
        if (Math.abs(m.lean[i]) > 0.003 || Math.abs(m.turn[i]) > 0.02) restless = true;
        const hanger = hangers.current[i];
        if (hanger) hanger.style.transform = `rotate(${m.lean[i].toFixed(4)}rad)`;
      }
      if (!restless) restless = m.pushes.some((value) => Math.abs(value) > 40);

      if (restless) m.frame = requestAnimationFrame(tick);
      else {
        m.frame = 0;
        m.lean.fill(0);
        m.turn.fill(0);
        for (const hanger of hangers.current) if (hanger) hanger.style.transform = "";
      }
    };

    m.last = performance.now();
    m.seen = el.scrollLeft;
    m.frame = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const m: Motion = {
      frame: 0,
      last: 0,
      spare: 0,
      seen: track.current?.scrollLeft ?? 0,
      speed: 0,
      coast: 0,
      drag: null,
      pushes: new Float32Array(HISTORY),
      head: 0,
      lean: new Float32Array(PIECES.length),
      turn: new Float32Array(PIECES.length),
    };
    motion.current = m;
    // Somebody has just hung these up: one small nudge, passed along the rail.
    m.pushes.fill(5200, HISTORY - 10);
    wake();
    return () => cancelAnimationFrame(m.frame);
  }, [wake]);

  const shove = (direction: number) => {
    const m = motion.current;
    const el = track.current;
    if (!m || !el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.scrollLeft += direction * el.clientWidth * 0.6;
      return;
    }
    const end = el.scrollWidth - el.clientWidth;
    const stuck = direction < 0 ? el.scrollLeft <= 1 : el.scrollLeft >= end - 1;
    // Against the end stop nothing can slide, but the clothes still feel the knock.
    if (stuck)
      for (let i = 1; i <= 8; i += 1)
        m.pushes[(m.head + HISTORY - i) % HISTORY] = -direction * 6500;
    else m.coast = direction * Math.min(2100, 900 + el.clientWidth * 0.75);
    wake();
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    if (!m) return;
    m.coast = 0;
    dragged.current = false;
    if (event.pointerType === "touch" || event.button !== 0) return;
    const at = event.currentTarget.scrollLeft;
    m.drag = { id: event.pointerId, startX: event.clientX, from: at, target: at, at };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = motion.current?.drag;
    if (!drag || drag.id !== event.pointerId) return;
    const way = event.clientX - drag.startX;
    if (!dragged.current) {
      if (Math.abs(way) < 6) return;
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.held = "";
    }
    const el = event.currentTarget;
    drag.target = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, drag.from - way));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) el.scrollLeft = drag.target;
    wake();
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    delete event.currentTarget.dataset.held;
    if (!m?.drag) return;
    m.drag = null;
    if (!dragged.current) m.coast = 0;
  };

  const add = (id: string, index: number) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    change(id, 1);
    const m = motion.current;
    if (!m) return;
    m.turn[index] += 0.9;
    if (index > 0) m.turn[index - 1] += 0.28;
    if (index < PIECES.length - 1) m.turn[index + 1] -= 0.28;
    wake();
  };

  return (
    <div className={s.rail}>
      <div className={s.tube} aria-hidden="true" />
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a scroll container everywhere */}
      <div
        ref={track}
        className={s.track}
        role="group"
        aria-label="The rail: twelve things we clean. Choose one to add it to your ticket"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling row must be reachable by keyboard
        tabIndex={0}
        onScroll={wake}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onLostPointerCapture={onPointerEnd}
      >
        {PIECES.map((piece, index) => {
          const count = counts[piece.id] ?? 0;
          return (
            <button
              key={piece.id}
              type="button"
              className={s.hanger}
              style={{ "--w": DRAWINGS[piece.id].width } as CSSProperties}
              data-piece={piece.id}
              onClick={() => add(piece.id, index)}
            >
              <span
                className={s.swing}
                ref={(node) => {
                  hangers.current[index] = node;
                }}
              >
                <Garment id={piece.id} count={count} />
              </span>
              <span className={s.label}>
                <span className={s.srOnly}>Add </span>
                {piece.name} <b>{pounds(piece.price)}</b>
                {count > 0 && <span className={s.srOnly}>, {count} on your ticket</span>}
              </span>
            </button>
          );
        })}
      </div>
      <div className={s.shove}>
        <button type="button" onClick={() => shove(-1)} aria-label="Push the rail back">
          <ArrowLeft aria-hidden="true" size={22} strokeWidth={2} />
        </button>
        <button type="button" onClick={() => shove(1)} aria-label="Push the rail on">
          <ArrowRight aria-hidden="true" size={22} strokeWidth={2} />
        </button>
      </div>
      <p className={s.srOnly} aria-live="polite">
        {pieces === 0
          ? "Your ticket is empty"
          : `${pieces} ${pieces === 1 ? "piece" : "pieces"}, ${pounds(total)}, ready ${DAYS[ready]}`}
      </p>
    </div>
  );
}
