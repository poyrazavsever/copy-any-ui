"use client";

import { type KeyboardEvent, type ReactNode, useCallback, useEffect, useRef } from "react";
import s from "./eye-clinic.module.css";

/** The opening look around: out over the rocks and back to the lighthouse, once. */
const TOUR_DELAY = 1.1;
const TOUR_TIME = 9;
const KEY_STEP = 44;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/**
 * The picture is drawn twice: soft for the whole stage, sharp inside the lens.
 * CSS alone places the lens on the lighthouse. Moving it is one offset: the lens goes by
 * (x, y) and the sharp picture inside it by (-x, -y), so the two always line up.
 */
export function LensStage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLButtonElement>(null);
  const sharp = useRef<HTMLImageElement>(null);
  const move = useRef({
    x: 0,
    y: 0,
    toX: 0,
    toY: 0,
    tour: -1,
    last: 0,
    frame: 0,
    still: false,
    grab: null as { x: number; y: number } | null,
  });

  const paint = useCallback(() => {
    const { x, y } = move.current;
    if (lens.current) lens.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (sharp.current) sharp.current.style.transform = `translate3d(${-x}px, ${-y}px, 0)`;
  }, []);

  const tick = useCallback(
    (now: number) => {
      const m = move.current;
      const dt = Math.min(0.05, m.last ? (now - m.last) / 1000 : 0.016);
      m.last = now;
      if (m.tour >= 0 && stage.current) {
        m.tour += dt;
        const u = clamp((m.tour - TOUR_DELAY) / TOUR_TIME, 0, 1);
        const out = Math.sin(Math.PI * u) ** 2;
        const box = stage.current.getBoundingClientRect();
        // On wide screens it goes out to sea on the right, so it never runs under the words.
        m.toX = out * box.width * (box.width < 700 ? -0.2 : 0.2);
        m.toY = out * box.height * 0.13 + Math.sin(2 * Math.PI * u) * 34;
        if (u >= 1) m.tour = -1;
      }
      const ease = m.still ? 1 : 1 - Math.exp(-dt * 8);
      m.x += (m.toX - m.x) * ease;
      m.y += (m.toY - m.y) * ease;
      const resting = m.tour < 0 && Math.abs(m.toX - m.x) + Math.abs(m.toY - m.y) < 0.2;
      if (resting) {
        m.x = m.toX;
        m.y = m.toY;
      }
      paint();
      m.frame = resting ? 0 : requestAnimationFrame(tick);
    },
    [paint],
  );

  const wake = useCallback(() => {
    const m = move.current;
    if (m.frame) return;
    m.last = 0;
    m.frame = requestAnimationFrame(tick);
  }, [tick]);

  /** Aim the lens at an offset from the lighthouse, kept inside the picture. */
  const aim = useCallback(
    (x: number, y: number) => {
      const m = move.current;
      const box = stage.current;
      const glass = lens.current;
      if (!box || !glass) return;
      const half = glass.offsetWidth / 2;
      const restX = glass.offsetLeft + half;
      const restY = glass.offsetTop + half;
      m.tour = -1;
      m.toX = clamp(x, half * 0.5 - restX, box.clientWidth - half * 0.5 - restX);
      m.toY = clamp(y, half * 0.5 - restY, box.clientHeight - half * 0.5 - restY);
      wake();
    },
    [wake],
  );

  useEffect(() => {
    const box = stage.current;
    if (!box) return;
    const m = move.current;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)");
    const setQuiet = () => {
      m.still = quiet.matches;
      if (quiet.matches) m.tour = -1;
    };
    setQuiet();
    if (!quiet.matches) m.tour = 0;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) wake();
      else {
        cancelAnimationFrame(m.frame);
        m.frame = 0;
      }
    });
    seen.observe(box);
    const home = () => aim(0, 0);
    quiet.addEventListener("change", setQuiet);
    addEventListener("resize", home);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(m.frame);
      m.frame = 0;
      quiet.removeEventListener("change", setQuiet);
      removeEventListener("resize", home);
    };
  }, [aim, wake]);

  useEffect(() => {
    const box = stage.current;
    if (!box) return;
    const m = move.current;
    const over = (event: PointerEvent) => {
      if (m.grab) {
        aim(event.clientX - m.grab.x, event.clientY - m.grab.y);
        return;
      }
      if (event.pointerType !== "mouse" || !lens.current) return;
      const frame = box.getBoundingClientRect();
      const half = lens.current.offsetWidth / 2;
      aim(
        event.clientX - frame.left - lens.current.offsetLeft - half,
        event.clientY - frame.top - lens.current.offsetTop - half,
      );
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && !m.grab) aim(0, 0);
    };
    const drop = () => {
      m.grab = null;
    };
    box.addEventListener("pointermove", over);
    box.addEventListener("pointerleave", leave);
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
    return () => {
      box.removeEventListener("pointermove", over);
      box.removeEventListener("pointerleave", leave);
      removeEventListener("pointerup", drop);
      removeEventListener("pointercancel", drop);
    };
  }, [aim]);

  const onKeyDown = (event: KeyboardEvent) => {
    const m = move.current;
    const step = {
      ArrowLeft: [-KEY_STEP, 0],
      ArrowRight: [KEY_STEP, 0],
      ArrowUp: [0, -KEY_STEP],
      ArrowDown: [0, KEY_STEP],
    }[event.key];
    if (step) aim(m.toX + step[0], m.toY + step[1]);
    else if (event.key === "Home" || event.key === "Escape") aim(0, 0);
    else return;
    event.preventDefault();
  };

  return (
    <div ref={stage} className={s.stage}>
      {/* Photo: Paulius Dragunas, Unsplash, regraded, with the sky carried on upwards */}
      {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
      <img
        className={s.soft}
        src="/blocks/eye-clinic/lighthouse-soft.webp"
        alt="A white lighthouse on a rocky point at dawn, out of focus except where the lens is"
        width={1400}
        height={1300}
        fetchPriority="high"
      />
      <button
        ref={lens}
        type="button"
        className={s.lens}
        aria-label="Lens. Move it over the picture with the arrow keys, Home takes it back to the lighthouse"
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          const m = move.current;
          m.tour = -1;
          m.grab = { x: event.clientX - m.x, y: event.clientY - m.y };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
      >
        <span className={s.tab} />
        <span className={s.glass}>
          {/* biome-ignore lint/performance/noImgElement: the same picture, sharp */}
          <img
            ref={sharp}
            className={s.sharp}
            src="/blocks/eye-clinic/lighthouse.webp"
            alt=""
            width={1400}
            height={1300}
            draggable={false}
            fetchPriority="high"
          />
        </span>
        <span className={s.rim} />
      </button>
      {children}
    </div>
  );
}
