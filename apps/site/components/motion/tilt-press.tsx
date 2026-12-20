"use client";

import { type ComponentProps, useRef } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button that tips toward the spot where it's pressed, as if it were a real key on a
 * hinge: press the left end and the left end goes down. It springs back flat on release.
 * Only `transform` changes. A keyboard press sinks it evenly.
 */
const css = `
.drape-tilt { transform: perspective(var(--tilt-depth, 500px)) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) scale(var(--ts, 1));
  transition: transform var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)); }
.drape-tilt[data-down] { transition-duration: 80ms; transition-timing-function: ease-out; }
@media (prefers-reduced-motion: reduce) {
  .drape-tilt { transform: none !important; transition: none; }
  .drape-tilt[data-down] { filter: brightness(0.92); }
}
`;

export function TiltPress({
  strength = 10,
  className = "",
  onPointerDown,
  onKeyDown,
  ...props
}: ComponentProps<typeof Button> & {
  /** Most it tips, in degrees. */
  strength?: number;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const set = (rx: number, ry: number, s: number) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", `${rx}deg`);
    el.style.setProperty("--ry", `${ry}deg`);
    el.style.setProperty("--ts", String(s));
    el.toggleAttribute("data-down", s !== 1);
  };
  const release = () => set(0, 0, 1);
  return (
    <>
      <style href="drapeui-tilt-press" precedence="drapeui">
        {css}
      </style>
      <Button
        ref={ref}
        className={`drape-tilt ${className}`}
        onPointerDown={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - b.left) / b.width - 0.5;
          const y = (e.clientY - b.top) / b.height - 0.5;
          set(y * strength * 2, -x * strength * 2, 0.97);
          onPointerDown?.(e);
        }}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") set(0, 0, 0.96);
          onKeyDown?.(e);
        }}
        onKeyUp={release}
        onBlur={release}
        {...props}
      />
    </>
  );
}
