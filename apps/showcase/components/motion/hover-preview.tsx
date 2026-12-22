"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * A list of links where resting on one shows a picture of it beside the pointer,
 * following it gently, as portfolio and agency sites do. The picture is decoration: each
 * link already says where it goes. Only with a mouse or trackpad; on touch screens and for
 * keyboard users it never appears, and nothing is lost.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-hover-preview { position: relative; }
.drape-hover-preview__float {
  position: fixed; left: 0; top: 0; z-index: 50; pointer-events: none;
  opacity: 0;
  transform: translate(var(--x, 0px), var(--y, 0px)) scale(0.9);
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    scale var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
}
.drape-hover-preview__float > * { display: none; }
.drape-hover-preview__float > [data-shown] { display: block; }
.drape-hover-preview[data-active] .drape-hover-preview__float { opacity: 1; transform: translate(var(--x, 0px), var(--y, 0px)) scale(1); }
@media (prefers-reduced-motion: reduce) {
  .drape-hover-preview__float { transition: none; }
}
}
`;

interface HoverPreviewProps {
  /** The links. Each needs `data-preview="<key>"` matching a key in `previews`. */
  children: ReactNode;
  previews: Record<string, ReactNode>;
  className?: string;
}

export function HoverPreview({ children, previews, className = "" }: HoverPreviewProps) {
  const root = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const f = float.current;
    if (!el || !f || !window.matchMedia("(hover: hover)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let frame = 0;
    const step = () => {
      // Ease toward the pointer so the picture trails it a little.
      x += (tx - x) * (reduce ? 1 : 0.2);
      y += (ty - y) * (reduce ? 1 : 0.2);
      f.style.setProperty("--x", `${x}px`);
      f.style.setProperty("--y", `${y}px`);
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX + 24;
      ty = e.clientY - f.offsetHeight / 2;
      const link = (e.target as Element).closest("[data-preview]");
      const key = link?.getAttribute("data-preview");
      for (const child of f.children)
        child.toggleAttribute("data-shown", child.getAttribute("data-key") === key);
      if (key && !el.hasAttribute("data-active")) {
        x = tx;
        y = ty;
      }
      el.toggleAttribute("data-active", Boolean(key));
      if (!frame) frame = requestAnimationFrame(step);
    };
    const leave = () => el.removeAttribute("data-active");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={root} className={`drape-hover-preview ${className}`}>
      <style href="drapeui-hover-preview" precedence="drapeui">
        {css}
      </style>
      {children}
      <div ref={float} aria-hidden className="drape-hover-preview__float">
        {Object.entries(previews).map(([key, node]) => (
          <div key={key} data-key={key}>
            {node}
          </div>
        ))}
      </div>
    </div>
  );
}
