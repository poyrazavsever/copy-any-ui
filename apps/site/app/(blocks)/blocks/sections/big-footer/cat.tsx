"use client";

import { useEffect, useRef, useState } from "react";
import s from "./big-footer.module.css";

const REACH = 11; // how far a pupil may travel, in drawing units

export function Cat() {
  const root = useRef<HTMLDivElement>(null);
  const pupils = useRef<SVGGElement>(null);
  const [hiding, setHiding] = useState(false);

  useEffect(() => {
    const box = root.current;
    const eyes = pupils.current;
    if (!box || !eyes) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = -6;
    let y = 4;
    let toX = x;
    let toY = y;
    let frame = 0;
    let back = 0;
    let down = false;

    const step = () => {
      x += (toX - x) * 0.18;
      y += (toY - y) * 0.18;
      eyes.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      frame = Math.abs(toX - x) + Math.abs(toY - y) > 0.05 ? requestAnimationFrame(step) : 0;
    };

    const look = (px: number, py: number) => {
      const r = box.getBoundingClientRect();
      const dx = px - (r.left + r.width * 0.5);
      const dy = py - (r.top + r.height * 0.72);
      const d = Math.hypot(dx, dy) || 1;
      const pull = Math.min(1, d / 260);
      toX = (dx / d) * REACH * pull;
      toY = (dy / d) * REACH * 0.7 * pull;
      if (still) return d / r.width;
      if (!frame) frame = requestAnimationFrame(step);
      return d / r.width;
    };

    const rise = (wait: number) => {
      clearTimeout(back);
      back = window.setTimeout(() => {
        down = false;
        setHiding(false);
      }, wait);
    };

    const onPointer = (event: PointerEvent) => {
      const near = look(event.clientX, event.clientY) < (down ? 0.62 : 0.46);
      if (near) {
        clearTimeout(back);
        if (!down) setHiding(true);
        down = true;
        // A finger does not hover away, so come back up unprompted.
        if (event.pointerType !== "mouse") rise(1100);
      } else if (down && event.pointerType === "mouse") {
        down = false;
        clearTimeout(back);
        back = window.setTimeout(() => setHiding(false), 450);
      }
    };
    const onLeave = () => down && rise(450);
    const onFocus = (event: FocusEvent) => {
      const r = (event.target as Element).getBoundingClientRect?.();
      if (r) look(r.left + r.width / 2, r.top + r.height / 2);
    };

    addEventListener("pointermove", onPointer, { passive: true });
    addEventListener("pointerdown", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(back);
      removeEventListener("pointermove", onPointer);
      removeEventListener("pointerdown", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("focusin", onFocus);
    };
  }, []);

  return (
    <div ref={root} className={s.cat} data-hiding={hiding} aria-hidden="true">
      <div className={s.window}>
        <svg viewBox="0 0 480 380" className={s.body} aria-hidden="true">
          {/* Tail: a thick line with a thinner one inside reads as an outline. */}
          <g className={s.tail}>
            <path d="M372 420C470 380 452 292 412 250C376 212 388 166 420 142" className={s.tube} />
            <path
              d="M372 420C470 380 452 292 412 250C376 212 388 166 420 142"
              className={s.hollow}
            />
            <path
              className={s.wick}
              d="M424 164C390 162 378 128 396 104C402 118 408 120 412 114C404 84 420 58 446 40C442 62 452 74 464 88C480 108 476 160 424 164Z"
            />
          </g>
          {/* Head: left ear whole, right ear singed. */}
          <path
            className={s.head}
            d="M92 430C74 372 76 318 92 276C88 222 92 172 104 128C108 116 118 114 128 122C152 140 172 160 188 182C214 174 246 174 272 182C282 168 292 156 304 146L310 162L324 134L332 154L350 122C362 168 366 224 360 276C376 318 378 372 360 430Z"
          />
          <path
            className={s.stroke}
            d="M122 168C120 188 118 208 118 228M122 168C136 180 148 192 158 206"
          />
          <path className={s.stroke} d="M212 208L216 232M228 204V236M244 208L240 232" />
          <g className={s.eyes}>
            <path
              className={s.eye}
              d="M122 272C152 268 184 282 206 306C200 342 134 346 124 310C120 296 120 284 122 272Z"
            />
            <path
              className={s.eye}
              d="M332 284C302 276 270 286 246 308C252 342 318 346 328 314C331 304 332 294 332 284Z"
            />
            <g ref={pupils} transform="translate(-6 4)">
              <ellipse className={s.pupil} cx="164" cy="308" rx="11" ry="17" />
              <ellipse className={s.pupil} cx="288" cy="308" rx="11" ry="17" />
            </g>
          </g>
          <path className={s.nose} d="M210 356H242L226 374Z" />
        </svg>
      </div>
      {["left", "right"].map((side) => (
        <svg key={side} viewBox="0 0 96 84" className={s.paw} data-side={side} aria-hidden="true">
          <path
            className={s.head}
            d="M8 46C6 18 22 8 34 14C40 4 58 4 62 14C76 8 90 20 88 46C88 66 76 76 48 76C20 76 8 66 8 46Z"
          />
          <path className={s.stroke} d="M34 40V58M62 40V58" />
        </svg>
      ))}
    </div>
  );
}
