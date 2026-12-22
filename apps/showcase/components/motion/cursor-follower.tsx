"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * A soft ring that follows the pointer around an area, a beat behind it, and grows over
 * anything you can click. Over an element with `data-cursor-label="View"` it becomes a
 * pill with that word in it. The system cursor stays: the ring is an extra, never a
 * replacement, so pointing is as precise as ever. Mouse only; on touch screens it never
 * appears, and with reduced motion the ring sits exactly on the pointer, without the trail.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-cursor { position: fixed; left: 0; top: 0; z-index: 70; pointer-events: none;
  display: grid; place-items: center; width: var(--cursor-size, 28px); height: var(--cursor-size, 28px);
  margin: calc(var(--cursor-size, 28px) / -2) 0 0 calc(var(--cursor-size, 28px) / -2);
  border-radius: 999px; border: 1.5px solid var(--cursor-color, var(--foreground, #000));
  color: var(--primary-foreground, #fff); font: 500 12px/1 var(--font-sans, system-ui); white-space: nowrap;
  opacity: 0; transition: opacity var(--dui-duration-base, 200ms) linear,
    width var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), height var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    margin var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), background-color var(--dui-duration-base, 200ms) linear,
    border-color var(--dui-duration-base, 200ms) linear; }
.drape-cursor[data-on] { opacity: 1; }
.drape-cursor[data-state="link"] { --cursor-size: 52px; background: color-mix(in oklab, var(--cursor-color, var(--foreground, #000)) 8%, transparent); }
.drape-cursor[data-state="label"] { --cursor-size: 76px; background: var(--cursor-color, var(--foreground, #000)); border-color: transparent; }
.drape-cursor > span { opacity: 0; transition: opacity var(--dui-duration-fast, 120ms) linear; }
.drape-cursor[data-state="label"] > span { opacity: 1; }
@media not ((hover: hover) and (pointer: fine)) { .drape-cursor { display: none; } }
}
`;

interface CursorFollowerProps {
  children: ReactNode;
  /** How closely the ring keeps up, 0–1 per frame. Lower trails further behind. */
  follow?: number;
  color?: string;
  className?: string;
}

export function CursorFollower({
  children,
  follow = 0.22,
  color,
  className = "",
}: CursorFollowerProps) {
  const area = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = area.current;
    const r = ring.current;
    if (!el || !r) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let frame = 0;
    let placed = false;

    const draw = () => {
      at.x += (target.x - at.x) * follow;
      at.y += (target.y - at.y) * follow;
      r.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
      // Stop once it has caught up; a moving pointer starts it again.
      frame = Math.hypot(target.x - at.x, target.y - at.y) > 0.3 ? requestAnimationFrame(draw) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!placed || still) {
        at.x = target.x;
        at.y = target.y;
        placed = true;
        r.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
      } else if (!frame) frame = requestAnimationFrame(draw);
      r.dataset.on = "";
      const hit = (e.target as Element).closest<HTMLElement>(
        "a, button, [role=button], [data-cursor-label]",
      );
      const text = hit?.dataset.cursorLabel;
      r.dataset.state = text ? "label" : hit ? "link" : "";
      if (text && label.current) label.current.textContent = text;
    };
    const leave = () => {
      delete r.dataset.on;
      placed = false;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [follow]);

  return (
    <div ref={area} className={className}>
      <style href="drapeui-cursor-follower" precedence="drapeui">
        {css}
      </style>
      {children}
      <div
        ref={ring}
        aria-hidden
        className="drape-cursor"
        style={color ? ({ "--cursor-color": color } as React.CSSProperties) : undefined}
      >
        <span ref={label} />
      </div>
    </div>
  );
}
