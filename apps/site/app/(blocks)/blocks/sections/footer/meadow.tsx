"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./footer.module.css";

/**
 * Sky, clouds, a word and three hills. The letters grow out of the grass when the scene comes into
 * view; the layers shift with the pointer and with how far the footer has been scrolled in.
 */
export function Meadow({ word }: { word: string }) {
  const scene = useRef<HTMLDivElement>(null);
  const [grown, setGrown] = useState(false);

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const now = { x: 0, y: 0 };
    const aim = { x: 0, y: 0 };
    let raf = 0;
    let near = false;

    const tick = () => {
      now.x += (aim.x - now.x) * 0.07;
      now.y += (aim.y - now.y) * 0.12;
      el.style.setProperty("--px", now.x.toFixed(4));
      el.style.setProperty("--py", now.y.toFixed(4));
      const moving = Math.abs(aim.x - now.x) + Math.abs(aim.y - now.y) > 0.001;
      raf = near && moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!raf && near && !query.matches) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      // 1 while the bottom of the scene is a full screen away, 0 once it is all in view.
      const left = el.getBoundingClientRect().bottom - window.innerHeight;
      aim.y = Math.max(0, Math.min(1, left / window.innerHeight));
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      aim.x = (e.clientX / window.innerWidth) * 2 - 1;
      wake();
    };
    const watchNear = new IntersectionObserver(([e]) => {
      near = Boolean(e?.isIntersecting);
      el.dataset.near = String(near);
      if (near) onScroll();
    });
    const watchWord = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setGrown(true);
      },
      { threshold: 0.55 },
    );
    watchNear.observe(el);
    watchWord.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      watchNear.disconnect();
      watchWord.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className={s.scene} ref={scene} data-grown={grown} aria-hidden="true">
      {/* Clouds cut from a photo by Spencer DeMera on Unsplash (photo-1743220879718-cf018157e48b). */}
      {["a", "b", "c"].map((c) => (
        <div key={c} className={`${s.cloud} ${s[`cloud-${c}`]}`}>
          {/* biome-ignore lint/performance/noImgElement: static cut-out on a drifting layer */}
          <img src={`/sections/footer/cloud-${c}.webp`} alt="" />
        </div>
      ))}
      {/* Hills cut from photos on Unsplash: back Chris Barbalis (photo-1518717202715-9fa9d099f58a),
          middle Massimiliano Morosinotto (photo-1650647526661-5dee44d4b62a), front Peter Muscutt
          (photo-1622972238561-ea0352ecb300). */}
      {/* biome-ignore lint/performance/noImgElement: static cut-out on a parallax layer */}
      <img className={`${s.hill} ${s.back}`} src="/sections/footer/hill-back.webp" alt="" />
      <div className={s.word}>
        {[...word].map((letter, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: letters repeat and never move
            key={i}
            className={s.letter}
            style={{ "--i": i } as CSSProperties}
          >
            <span>{letter}</span>
          </span>
        ))}
      </div>
      {/* biome-ignore lint/performance/noImgElement: static cut-out on a parallax layer */}
      <img className={`${s.hill} ${s.middle}`} src="/sections/footer/hill-main.webp" alt="" />
      {/* biome-ignore lint/performance/noImgElement: static cut-out on a parallax layer */}
      <img className={`${s.hill} ${s.front}`} src="/sections/footer/hill-front.webp" alt="" />
    </div>
  );
}
