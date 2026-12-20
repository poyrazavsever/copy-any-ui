"use client";

import { type ComponentProps, type CSSProperties, useState } from "react";

/**
 * A button whose word squashes like rubber while you hold it: the letters turn heavy and
 * squat, starting at the one under your finger and spreading outward, and on release they
 * spring back past their shape and settle. Needs a variable font for the weight. The
 * button is as wide as the heavy word from the start, so nothing around it moves. Space
 * and Enter press it too. With reduced motion only the weight changes, without the squash.
 */
const css = `
.drape-stretch { display: inline-grid; justify-items: center; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
.drape-stretch > * { grid-area: 1 / 1; white-space: nowrap; }
.drape-stretch > [data-reserve] { visibility: hidden; font-weight: var(--st-max, 900); }
.drape-stretch > [data-face] > span { display: inline-block; font-weight: var(--st-min, 300); transform-origin: 50% 85%;
  transition: font-weight calc(var(--dui-duration-slow, 320ms) * 1.3) var(--dui-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1)),
    transform calc(var(--dui-duration-slow, 320ms) * 1.6) var(--dui-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1));
  transition-delay: calc(var(--d, 0) * var(--dui-stagger, 40ms) * 0.5); }
[data-pressed] > .drape-stretch > [data-face] > span { font-weight: var(--st-max, 900); transform: scale(1.1, 0.8);
  transition-timing-function: var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)); transition-duration: var(--dui-duration-base, 200ms); }
@media (prefers-reduced-motion: reduce) {
  .drape-stretch > [data-face] > span { transform: none !important; transition-delay: 0ms !important; }
}
`;

type PressStretchProps = Omit<ComponentProps<"button">, "children"> & {
  text: string;
  min?: number;
  max?: number;
};

export function PressStretch({
  text,
  min = 300,
  max = 900,
  className = "",
  style,
  ...props
}: PressStretchProps) {
  const [pressed, setPressed] = useState<number | null>(null);
  const letters = Array.from(text);
  const release = () => setPressed(null);
  return (
    <button
      type="button"
      {...props}
      data-pressed={pressed !== null ? "" : undefined}
      className={className}
      style={{ "--st-min": min, "--st-max": max, ...style } as CSSProperties}
      onPointerDown={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        setPressed(Math.floor(((e.clientX - box.left) / box.width) * letters.length));
        props.onPointerDown?.(e);
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat)
          setPressed(Math.floor(letters.length / 2));
        props.onKeyDown?.(e);
      }}
      onKeyUp={release}
      onBlur={release}
    >
      <style href="drapeui-press-stretch" precedence="drapeui">
        {css}
      </style>
      <span className="drape-stretch">
        <span data-reserve aria-hidden>
          {text}
        </span>
        <span data-face aria-hidden>
          {letters.map((c, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed label
              key={i}
              style={{ "--d": Math.abs(i - (pressed ?? letters.length / 2)) } as CSSProperties}
            >
              {c === " " ? "\u00a0" : c}
            </span>
          ))}
        </span>
        <span className="sr-only">{text}</span>
      </span>
    </button>
  );
}
