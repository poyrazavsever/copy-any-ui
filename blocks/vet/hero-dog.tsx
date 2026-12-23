"use client";

import { useEffect, useRef } from "react";
import s from "./vet.module.css";

const LINE = "sit. stay. get well. ";

/** Three planes: the running words, the dog and the light behind both. They lean after the pointer. */
export function HeroDog() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [glow, words, dog] = [...el.children] as HTMLElement[];
    const line = words.firstElementChild as HTMLElement;
    const aim = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let run = 0;
    let frame = 0;
    let last = 0;
    const tick = (time: number) => {
      const step = Math.min((time - last) / 1000, 0.05);
      last = time;
      const k = 1 - Math.exp(-step * 5);
      now.x += (aim.x - now.x) * k;
      now.y += (aim.y - now.y) * k;
      run = (run + step * 46) % (line.offsetWidth / 2);
      glow.style.transform = `translate3d(${now.x * -26}px, ${now.y * -16}px, 0)`;
      words.style.transform = `translate3d(${now.x * -20}px, ${now.y * -8}px, 0)`;
      line.style.transform = `translate3d(${-run}px, 0, 0)`;
      dog.style.transform = `translate3d(${now.x * 13}px, ${now.y * 9}px, 0) rotateY(${now.x * 5}deg) rotateX(${now.y * -2.5}deg) rotateZ(${now.x * 0.9}deg)`;
      frame = requestAnimationFrame(tick);
    };
    const point = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      aim.x = (event.clientX / innerWidth) * 2 - 1;
      aim.y = (event.clientY / innerHeight) * 2 - 1;
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    watch.observe(el);
    addEventListener("pointermove", point, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      removeEventListener("pointermove", point);
    };
  }, []);

  return (
    <div className={s.stage} ref={root}>
      <i className={s.glow} />
      <div className={s.words} aria-hidden="true">
        <span>
          {LINE}
          {LINE}
        </span>
      </div>
      <div className={s.dog}>
        {/* biome-ignore lint/performance/noImgElement: a block is one file with plain images */}
        <img
          src="/blocks/vet/dog.webp"
          alt="A pale, long-haired dog looking up with both ears out"
          width={1180}
          height={1297}
          fetchPriority="high"
        />
      </div>
    </div>
  );
}
