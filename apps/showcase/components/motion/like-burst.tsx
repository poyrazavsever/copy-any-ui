"use client";

import { Heart } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A like (or favourite, or star) toggle: turning it on fills the heart with a pop and sends
 * a small ring of dots outward; turning it off just empties it. It's a real toggle
 * (`aria-pressed`), so screen readers hear whether it's on. Only `transform` and
 * `opacity` move, so the layout never does.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-like-pop { 0% { transform: scale(0.6); } 55% { transform: scale(var(--pop-scale, 1.3)); } 100% { transform: scale(1); } }
@keyframes drape-like-dot { 0% { transform: rotate(var(--a)) translateY(0) scale(1); opacity: 1; } 100% { transform: rotate(var(--a)) translateY(calc(-1 * var(--like-reach, 14px))) scale(0); opacity: 0; } }
.drape-like { position: relative; display: inline-grid; place-items: center; }
.drape-like svg { transition: fill var(--dui-duration-fast, 120ms), color var(--dui-duration-fast, 120ms); }
[aria-pressed="true"] .drape-like svg { fill: var(--like-color, var(--destructive)); color: var(--like-color, var(--destructive)); animation: drape-like-pop var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)); }
.drape-like i { position: absolute; left: 50%; top: 50%; width: 4px; height: 4px; margin: -2px; border-radius: 9999px; background: var(--like-color, var(--destructive)); opacity: 0; pointer-events: none; }
[aria-pressed="true"] .drape-like i { animation: drape-like-dot var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out) both; }
@media (prefers-reduced-motion: reduce) {
  [aria-pressed="true"] .drape-like svg, [aria-pressed="true"] .drape-like i { animation: none; }
}
}
`;

type LikeBurstProps = Omit<ComponentProps<typeof Button>, "onClick"> & {
  defaultLiked?: boolean;
  /** What it likes, for screen readers: "Like this post". */
  label?: string;
  onChange?: (liked: boolean) => void;
};

export function LikeBurst({
  defaultLiked = false,
  label = "Like",
  onChange,
  variant = "ghost",
  size = "icon",
  ...props
}: LikeBurstProps) {
  const [liked, setLiked] = useState(defaultLiked);
  return (
    <Button
      variant={variant}
      size={size}
      {...props}
      aria-label={label}
      aria-pressed={liked}
      onClick={() => {
        setLiked(!liked);
        onChange?.(!liked);
      }}
    >
      <style href="drapeui-like-burst" precedence="drapeui">
        {css}
      </style>
      <span className="drape-like">
        <Heart />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <i key={a} style={{ ["--a" as string]: `${a}deg` }} />
        ))}
      </span>
    </Button>
  );
}
