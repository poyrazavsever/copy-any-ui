"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./vet.module.css";

type Props = { src: string; width: number; height: number; className: string; near?: number };

/** A pet looking over the edge of a section. Come close and it ducks; walk away and it returns. */
export function Peek({ src, width, height, className, near = 150 }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const move = (event: PointerEvent) => {
      const { left, top, right, bottom } = el.getBoundingClientRect();
      const dx = Math.max(left - event.clientX, 0, event.clientX - right);
      const dy = Math.max(top - event.clientY, 0, event.clientY - bottom);
      if (Math.hypot(dx, dy) > near * (event.pointerType === "touch" ? 0.2 : 0.5)) return;
      setHidden(true);
      clearTimeout(timer);
      timer = window.setTimeout(() => setHidden(false), 1100);
    };
    const watch = new IntersectionObserver(([entry]) => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", move);
      if (!entry.isIntersecting) return;
      addEventListener("pointermove", move, { passive: true });
      addEventListener("pointerdown", move, { passive: true });
    });
    watch.observe(el);
    return () => {
      clearTimeout(timer);
      watch.disconnect();
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", move);
    };
  }, [near]);

  return (
    <div
      ref={box}
      className={`${s.peek} ${className}`}
      data-hidden={hidden}
      style={{ aspectRatio: `${width} / ${height}` } as CSSProperties}
      aria-hidden="true"
    >
      {/* biome-ignore lint/performance/noImgElement: a block is one file with plain images */}
      <img src={src} alt="" width={width} height={height} loading="lazy" />
    </div>
  );
}
